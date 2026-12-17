import { RealtimeClient, type RealtimeChannel } from '@supabase/realtime-js'
import { getCurrentTalent, subscribe as subscribeToTalents } from '../data/talents.ts'
import { player } from '../engine/player.ts'
import { sameTile } from '../engine/route.ts'
import { getArea, subscribe as subscribeToTravel } from '../engine/travel.ts'
import { channelFor, PUBLIC_KEY, SERVICE_URL } from './config.ts'
import { checkMessage, checkVisitor, isVisitorId, type Kind, type Messages, type Visitor } from './contract.ts'

// What one visitor sends: never more than 20 messages in 10 seconds.
const SEND_PER_SECOND = 1.5
const SEND_BURST = 5
// What is accepted from another. Wider, because a slow network delivers many at once.
const ACCEPT_PER_SECOND = 4
const ACCEPT_BURST = 20
// Changes of place or look closer than this travel together.
const SETTLE_MS = 500
// How long they stand before their new place is published. The walk was already told to those who are here.
const STAND_MS = 1000
// How often a new destination is looked for.
const WALK_MS = 100
const FIRST_WAIT_MS = 1000
const MAX_WAIT_MS = 60_000
// A connection that lasts less counts as one more failure.
const STEADY_MS = 10_000

// How many walks the others were told. It goes on in the next connection, because they may still remember the last one.
let walks = 0

export type Connection = ReturnType<typeof openConnection>

// Goes up by one with each message and down at a steady pace.
function createMeter(perSecond: number) {
  let level = 0
  let readAt = performance.now()
  return {
    read() {
      const now = performance.now()
      level = Math.max(0, level - ((now - readAt) / 1000) * perSecond)
      readAt = now
      return level
    },
    add() {
      level++
    },
  }
}

export function openConnection(
  myId: string,
  onOnline: (online: Visitor[] | null) => void,
  onMessage: <K extends Kind>(kind: K, from: Visitor, content: Messages[K]) => void,
) {
  let closed = false
  let failures = 0
  let onlineSince = Infinity
  let channel: RealtimeChannel
  let joinTimer: ReturnType<typeof setTimeout> | undefined
  let publishTimer: ReturnType<typeof setTimeout> | undefined
  // What the others know of this visitor, as text.
  let published: string | undefined
  let standTimer: ReturnType<typeof setTimeout> | undefined
  // The last destination the others were told.
  let told = { area: getArea(), tile: player.tile }
  let stood = { tile: player.tile, facing: player.facing, walks }
  let online = new Map<string, Visitor>()
  const sent = createMeter(SEND_PER_SECOND)
  const received = new Map<string, ReturnType<typeof createMeter>>()

  // Counted here because the client starts again from its first wait when a full service accepts and then closes.
  function nextWait() {
    if (performance.now() - onlineSince > STEADY_MS) failures = 0
    onlineSince = Infinity
    return Math.min(MAX_WAIT_MS, FIRST_WAIT_MS * 2 ** failures++)
  }

  const client = new RealtimeClient(SERVICE_URL, {
    params: { apikey: PUBLIC_KEY },
    reconnectAfterMs: nextWait,
    // The version where every message is JSON text.
    vsn: '1.0.0',
    // The client throws on some messages that anyone can send.
    decode(text, read) {
      try {
        read(JSON.parse(text as string))
      } catch {
        // Ignored, as everything that is not in the expected form.
      }
    },
  })

  function meterOf(id: string) {
    let meter = received.get(id)
    if (!meter) received.set(id, (meter = createMeter(ACCEPT_PER_SECOND)))
    return meter
  }

  function isFlooding(id: string) {
    return meterOf(id).read() > ACCEPT_BURST
  }

  function join() {
    // The id as key: after a lost connection the old presence can stay for a while, and it is still one visitor.
    channel = client.channel(channelFor(location.hostname), { config: { presence: { key: myId } } })
    channel
      .on('presence', { event: 'join' }, ({ key }) => meterOf(key).add())
      .on('presence', { event: 'sync' }, readOnline)
      .on('broadcast', { event: '*' }, readMessage)
      .subscribe((status) => {
        if (closed) return
        if (status === 'SUBSCRIBED') {
          published = undefined
          publish()
          return
        }
        online = new Map()
        onOnline(null)
        // The client joins again by itself after any other failure.
        if (status === 'CLOSED') joinTimer = setTimeout(join, nextWait())
      })
  }

  function readOnline() {
    const next = new Map<string, Visitor>()
    for (const [id, presences] of Object.entries(channel.presenceState())) {
      const visitor = isFlooding(id) ? online.get(id) : checkVisitor(id, presences.at(-1))
      if (visitor) next.set(id, visitor)
    }
    online = next
    if (closed || !online.has(myId)) return
    onlineSince = Math.min(onlineSince, performance.now())
    onOnline([...online.values()])
  }

  function readMessage({ event, payload }: { event: string; payload?: any }) {
    const id = payload?.id
    if (closed || !isVisitorId(id) || id === myId) return
    const from = online.get(id)
    if (!from) return
    meterOf(id).add()
    if (isFlooding(id)) return
    const kind = event as Kind
    const content = checkMessage(kind, payload)
    if (content) onMessage(kind, from, content)
  }

  function canSend(burst: number) {
    // Out of the channel, the client would send by HTTP instead.
    if (!client.isConnected() || channel.state !== 'joined' || sent.read() + 1 > burst) return false
    sent.add()
    return true
  }

  function readPlace() {
    if (!player.destination) stood = { tile: player.tile, facing: player.facing, walks }
  }

  function publish() {
    readPlace()
    const visitor = checkVisitor(myId, { talent: getCurrentTalent().id, avatar: getCurrentTalent().avatar, area: getArea(), ...stood })
    if (!visitor) return
    const { id, ...presence } = visitor
    const text = JSON.stringify(presence)
    if (text === published || channel.state !== 'joined') return
    if (!canSend(SEND_BURST)) return publishSoon()
    published = text
    channel.track(presence)
  }

  function publishSoon() {
    publishTimer ??= setTimeout(() => {
      publishTimer = undefined
      publish()
    }, SETTLE_MS)
  }

  function send<K extends Kind>(kind: K, content: Messages[K]) {
    const checked = checkMessage(kind, content)
    // Always leaves room for the next change of place.
    if (!checked || !canSend(SEND_BURST - 1)) return false
    channel.send({ type: 'broadcast', event: kind, payload: { id: myId, ...checked } })
    return true
  }

  // One that cannot be sent yet is tried again, so the last one always arrives.
  function tellWalk() {
    const { tile, destination, heading } = player
    const next = { area: getArea(), tile: destination ? (heading ?? destination) : tile }
    if (next.area === told.area && sameTile(next.tile, told.tile)) return
    // Whoever has just entered did not walk: their place says where they are.
    const entered = next.area !== told.area && !destination
    if (!entered && !send('walk', { ...next, walks: walks + 1 })) return
    if (!entered) walks++
    told = next
  }

  const walkTimer = setInterval(tellWalk, WALK_MS)
  const stops = [
    subscribeToTalents(publishSoon),
    subscribeToTravel(() => {
      readPlace()
      publishSoon()
    }),
    player.onArrive(() => {
      clearTimeout(standTimer)
      standTimer = setTimeout(publish, STAND_MS)
    }),
  ]
  join()

  return {
    send<K extends Kind>(kind: K, content: Messages[K]) {
      // First the walk in course, so the others play a gesture after it too.
      tellWalk()
      return send(kind, content)
    },
    close() {
      closed = true
      stops.forEach((stop) => stop())
      clearTimeout(joinTimer)
      clearTimeout(publishTimer)
      clearTimeout(standTimer)
      clearInterval(walkTimer)
      channel.unsubscribe()
      client.disconnect()
    },
  }
}
