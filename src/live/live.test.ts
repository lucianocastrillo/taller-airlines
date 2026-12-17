import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { Messages, Visitor } from './contract.ts'
import { createStandIn, type StandIn } from './standIn.ts'

vi.mock('../avatar/avatarImage.ts', () => ({ drawAvatarImage: vi.fn() }))

let service: StandIn
const saved = new Map<string, string>()
const leavers: (() => void)[] = []
const problems: unknown[] = []

beforeEach(() => {
  vi.useFakeTimers()
  saved.clear()
  service = createStandIn()
  // Also with the switch off in the code.
  vi.doMock('./config.ts', async (original) => ({ ...(await original<object>()), LIVE: true }))
  vi.stubGlobal('window', { matchMedia: () => ({ matches: true }), addEventListener() {} })
  vi.stubGlobal('localStorage', { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) })
  vi.stubGlobal('location', { hostname: 'localhost' })
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => setTimeout(run, 16))
  vi.stubGlobal('cancelAnimationFrame', clearTimeout)
  vi.stubGlobal('WebSocket', StandInSocket)
  vi.stubGlobal('fetch', () => problems.push('fetch'))
  for (const level of ['error', 'warn'] as const) vi.spyOn(console, level).mockImplementation((...text) => void problems.push(text))
})
afterEach(() => {
  leavers.splice(0).forEach((leave) => leave())
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.doUnmock('./config.ts')
  expect(problems.splice(0)).toEqual([])
})

// What the browser gives, with the stand-in at the other end.
class StandInSocket {
  readyState = 0
  onopen?: () => void
  onmessage?: (event: { data: string }) => void
  onclose?: (event: { code: number }) => void
  onerror?: () => void
  private end?: ReturnType<StandIn['connect']>
  constructor() {
    setTimeout(() => {
      if (this.readyState !== 0) return
      this.readyState = 1
      this.end = service.connect(
        (data) => setTimeout(() => this.readyState === 1 && this.onmessage?.({ data })),
        () => this.close(),
      )
      this.onopen?.()
    })
  }
  send(text: string) {
    this.end!.receive(text)
  }
  close() {
    if (this.readyState === 3) return
    this.readyState = 3
    this.end?.close()
    setTimeout(() => this.onclose?.({ code: 1000 }))
  }
}

// Another visitor: the game loaded again, with its own state.
async function enter() {
  vi.resetModules()
  const live = await import('./live.ts')
  const travel = await import('../engine/travel.ts')
  const talents = await import('../data/talents.ts')
  const { areas } = await import('../engine/areas.ts')
  const { player } = await import('../engine/player.ts')
  const people = await import('./people.ts')
  // Loaded before, so the time of the tests does not depend on it.
  await import('./connection.ts')
  const leave = live.connect() ?? (() => {})
  leavers.push(leave)
  return { ...people, ...live, ...travel, ...talents, areas, player, leave, count: () => live.getOnline()?.length }
}

const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms)

type Frame = { topic: string; event: string; payload: any }
const sentFrames = () => service.sent.map((text) => JSON.parse(text) as Frame)
// What counts for the limits of the service.
const sentMessages = () => sentFrames().filter(({ event }) => event === 'broadcast' || event === 'presence')

test('two visitors see each other, where they are, and when one leaves', async () => {
  const one = await enter()
  expect(one.getOnline()).toBeNull()
  const two = await enter()
  await pass(1000)
  expect([one.count(), two.count()]).toEqual([2, 2])
  two.travelTo('galley')
  await pass(2000)
  expect(one.getOnline()!.find(({ id }) => id === two.myId)?.area).toBe('galley')
  two.leave()
  await pass(1000)
  expect([one.count(), two.getOnline()]).toEqual([1, null])
  two.connect()
  await pass(1000)
  expect(one.count()).toBe(2)
})

test('each kind of message reaches the others, and not who sent it', async () => {
  const one = await enter()
  const two = await enter()
  await pass(1000)
  const { x, y } = one.areas.cockpit.room.entry
  const contents: Messages = { walk: { area: 'cockpit', tile: { x, y }, walks: 1 }, phrase: { phrase: 'hello', area: 'cockpit' }, emote: { emote: 'dance', area: 'cockpit' }, takeoff: { ago: 0 } }
  for (const kind of ['walk', 'phrase', 'emote', 'takeoff'] as const) {
    const heard = vi.fn()
    one.listen(kind, heard)
    const stop = two.listen(kind, heard)
    one.send(kind, contents[kind])
    await pass(1000)
    expect(heard.mock.calls).toEqual([[expect.objectContaining({ id: one.myId }), contents[kind]]])
    stop()
    one.send(kind, contents[kind])
    await pass(1000)
    expect(heard).toHaveBeenCalledOnce()
  }
})

test('only the fields of the contract are sent, whatever the talent has saved or a feature passes', async () => {
  const one = await enter()
  await pass(1000)
  one.travelTo('galley')
  await pass(2000)
  one.send('phrase', { phrase: 'hello', area: 'galley', text: 'Typed by someone' } as Messages['phrase'])
  one.send('phrase', { phrase: 'Typed by someone' as 'hello', area: 'galley' })
  one.send('emote', { emote: 'wave', area: 'galley' })
  await pass(60_000)
  one.leave()
  await pass(1000)
  const id = expect.stringMatching(/^[0-9a-f]{32}$/)
  const place = { area: expect.any(String), tile: { x: expect.any(Number), y: expect.any(Number) }, facing: 'SW', walks: 0 }
  const { id: talent, avatar, name } = one.getCurrentTalent()
  const expected: Record<string, unknown> = {
    phx_join: { config: { broadcast: expect.any(Object), presence: { key: id, enabled: true }, postgres_changes: [], private: false } },
    presence: { type: 'presence', event: 'track', payload: { talent, avatar, ...place } },
    heartbeat: {},
    phx_leave: {},
  }
  const kinds = new Set<string>()
  for (const { topic, event, payload } of sentFrames()) {
    kinds.add(event)
    expect(topic).toBe(event === 'heartbeat' ? 'phoenix' : 'realtime:airport-local')
    if (event !== 'broadcast') expect(payload).toEqual(expected[event])
  }
  expect([...kinds].sort()).toEqual(['broadcast', 'heartbeat', 'phx_join', 'phx_leave', 'presence'])
  expect(sentFrames().filter(({ event }) => event === 'broadcast').map(({ payload }) => payload)).toEqual([
    { type: 'broadcast', event: 'phrase', payload: { id: one.myId, phrase: 'hello', area: 'galley' } },
    { type: 'broadcast', event: 'emote', payload: { id: one.myId, emote: 'wave', area: 'galley' } },
  ])
  expect(service.sent.join()).not.toContain(name)
})

test('one visitor sends at most 2 messages a second on average', async () => {
  const one = await enter()
  await pass(1000)
  const before = sentMessages().length
  for (let i = 0; i < 100; i++) {
    one.send('emote', { emote: 'wave', area: 'check-in' })
    if (i % 10 === 0) one.travelTo(i % 20 ? 'galley' : 'cockpit')
    await pass(100)
  }
  const sent = sentMessages().length - before
  expect(sent).toBeLessThanOrEqual(20)
  expect(sent).toBeGreaterThan(10)
  // The last place still arrives.
  await pass(3000)
  expect(one.getOnline()![0].area).toBe(one.getArea())
})

test('whoever sends many more is ignored, until they stop, and the others are not', async () => {
  const one = await enter()
  const two = await enter()
  await pass(1000)
  const id = 'f'.repeat(32)
  const { id: _, ...presence } = one.getOnline()![0]
  service.present(id, presence)
  await pass(100)
  const heard = vi.fn<(from: Visitor) => void>()
  one.listen('emote', heard)
  for (let i = 0; i < 500; i++) {
    service.broadcast('emote', { id, emote: 'wave', area: 'check-in' })
    await pass(10)
  }
  const accepted = heard.mock.calls.length
  expect(accepted).toBeLessThan(30)
  two.send('emote', { emote: 'dance', area: 'check-in' })
  await pass(100)
  expect(heard).toHaveBeenCalledTimes(accepted + 1)
  expect(heard.mock.lastCall![0].id).toBe(two.myId)
  await pass(200_000)
  service.broadcast('emote', { id, emote: 'wave', area: 'check-in' })
  await pass(100)
  expect(heard).toHaveBeenCalledTimes(accepted + 2)
})

test('whoever changes place without pause is left where they were', async () => {
  const one = await enter()
  await pass(1000)
  const { id: _, ...presence } = one.getOnline()![0]
  const other = service.present('e'.repeat(32), presence)
  await pass(100)
  for (let i = 0; i < 300; i++) {
    const area = i % 2 ? 'galley' : 'cockpit'
    const { x, y } = one.areas[area].room.entry
    other.track({ ...presence, area, tile: { x, y } })
    await pass(1)
  }
  other.track(presence)
  await pass(100)
  expect(one.getOnline()!.find(({ id }) => id.startsWith('eee'))!.area).not.toBe(presence.area)
})

test('what is not in the expected form is ignored without an error, and the rest goes on', async () => {
  const one = await enter()
  const two = await enter()
  await pass(1000)
  const heard = vi.fn()
  for (const kind of ['walk', 'phrase', 'emote', 'takeoff'] as const) one.listen(kind, heard)
  const { id: _, ...presence } = one.getOnline()![0]
  const present = [
    service.present('a text in place of an id', presence),
    service.present('a'.repeat(32), { ...presence, talent: 'nobody' }),
    service.present('b'.repeat(32), { ...presence, more: 'x'.repeat(100_000) }),
    service.present('c'.repeat(32), {}),
  ]
  await pass(100)
  const id = two.myId
  service.broadcast('phrase', { id: 'a text in place of an id', phrase: 'hello', area: 'check-in' })
  service.broadcast('phrase', { id: 'a'.repeat(32), phrase: 'hello', area: 'check-in' })
  service.broadcast('phrase', { id: one.myId, phrase: 'hello', area: 'check-in' })
  service.broadcast('phrase', { id, phrase: 'Anything', area: 'check-in' })
  service.broadcast('emote', { id, emote: 'wave', area: 'check-in', more: 'x'.repeat(100_000) })
  service.broadcast('walk', { id, area: 'galley', tile: { x: 99, y: 99 }, walks: 1 })
  service.broadcast('shout', { id })
  service.broadcast('constructor', { id })
  service.broadcast(7, { id })
  service.broadcast(null, null)
  service.broadcast('phrase', 'hello', { ids: 1 })
  for (const text of ['', 'not JSON', 'null', '7', '[]', '{}', '{"topic":7}', `{"topic":"${service.topics()[0]}","event":"presence_diff","payload":null}`]) service.deliverAll(text)
  await pass(1000)
  expect(heard).not.toHaveBeenCalled()
  expect(one.count()).toBe(2)
  present.forEach(({ leave }) => leave())
  two.send('phrase', { phrase: 'welcome', area: 'check-in' })
  await pass(1000)
  expect(heard).toHaveBeenCalledOnce()
})

test('a lost connection hides who is online and comes back by itself, with nobody counted twice', async () => {
  const one = await enter()
  const two = await enter()
  await pass(1000)
  service.cut({ ghosts: true })
  await pass(10)
  expect([one.getOnline(), two.getOnline()]).toEqual([null, null])
  one.send('emote', { emote: 'wave', area: 'check-in' })
  await pass(5000)
  expect([one.count(), two.count()]).toEqual([2, 2])
  // The service closes the channel, as when the limit of messages is passed.
  service.closeChannels()
  await pass(10)
  expect(one.getOnline()).toBeNull()
  await pass(5000)
  expect([one.count(), two.count()]).toEqual([2, 2])
})

test('a connection that stops answering, as after a sleep, is replaced', async () => {
  const one = await enter()
  await pass(1000)
  service.mode = 'silent'
  await pass(60_000)
  expect(one.getOnline()).toBeNull()
  service.mode = 'working'
  await pass(90_000)
  expect(one.count()).toBe(1)
})

test('the waits between attempts grow while the service accepts and cuts', async () => {
  const one = await enter()
  const cutting = setInterval(() => service.cut(), 5)
  await pass(200_000)
  const { attempts } = service
  const waits = attempts.slice(1).map((at, i) => at - attempts[i])
  expect(waits.length).toBeGreaterThan(4)
  expect(waits.length).toBeLessThan(12)
  waits.slice(1).forEach((wait, i) => expect(wait).toBeGreaterThan(Math.min(50_000, waits[i] * 1.5)))
  expect(one.getOnline()).toBeNull()
  clearInterval(cutting)
  await pass(65_000)
  expect(one.count()).toBe(1)
})

test('a full service is asked less and less, and nothing is sent by another way', async () => {
  service.mode = 'full'
  const one = await enter()
  await pass(60_000)
  one.send('emote', { emote: 'wave', area: 'check-in' })
  expect(one.getOnline()).toBeNull()
  expect(sentMessages()).toEqual([])
  expect(sentFrames().filter(({ event }) => event === 'phx_join').length).toBeLessThan(12)
  service.mode = 'working'
  await pass(15_000)
  expect(one.count()).toBe(1)
})

test('leaving before the live part is loaded never connects', async () => {
  const one = await enter()
  one.leave()
  await pass(5000)
  expect(service.attempts).toEqual([])
})

test('with the switch off it never connects', async () => {
  vi.doMock('./config.ts', async (original) => ({ ...(await original<object>()), LIVE: false }))
  const one = await enter()
  one.send('emote', { emote: 'wave', area: 'check-in' })
  await pass(5000)
  expect([one.getOnline(), one.getPeople(), service.attempts]).toEqual([null, [], []])
})

type Game = Awaited<ReturnType<typeof enter>>

// The frames of those games, for that long.
async function play(ms: number, ...games: Game[]) {
  for (let left = ms; left > 0; left -= 20) {
    await pass(20)
    for (const { player, advancePeople } of games) {
      player.advance(20)
      advancePeople()
    }
  }
}

// Each enters alone: the live part of a game loads a frame later, from the last game that was entered.
async function meet() {
  const one = await enter()
  await play(1000, one)
  const two = await enter()
  await play(1000, one, two)
  return { one, two }
}

// What one sees of the other.
const seen = (one: Game, other: { myId: string }) => one.getPeople().find(({ id }) => id === other.myId)
const placeOf = ({ x, y }: { x: number; y: number }) => ({ x, y })
// Free tiles of the first area, far from each other and from its entry.
const far = { x: 1, y: 9 }
const other = { x: 10, y: 1 }
const walksSent = () => sentFrames().filter(({ event, payload }) => event === 'broadcast' && payload.event === 'walk').map(({ payload }) => payload.payload)

test('whoever enters the area appears for those there, and they for them, with look, facing and first name', async () => {
  const one = await enter()
  await play(1000, one)
  const two = await enter()
  two.player.facing = 'NE'
  await play(1000, one, two)
  expect(seen(one, two)).toMatchObject({ name: one.getCurrentTalent().name.split(' ')[0], walker: { facing: 'NE', tile: placeOf(two.player) } })
  expect(seen(two, one)).toMatchObject({ visitor: { avatar: one.getCurrentTalent().avatar }, walker: { facing: 'SW' } })
  expect([one.getPeople().length, seen(one, one)]).toEqual([1, undefined])
  two.travelTo('galley')
  await play(2000, one, two)
  expect([one.getPeople(), two.getPeople()]).toEqual([[], []])
  one.travelTo('galley')
  await play(2000, one, two)
  expect([seen(one, two), seen(two, one)]).toEqual([expect.anything(), expect.anything()])
  two.leave()
  await play(1000, one, two)
  expect([one.getPeople(), two.getPeople()]).toEqual([[], []])
})

test('whoever typed their name is seen as a visitor, also by someone who typed another, and no name is sent', async () => {
  const { one, two } = await meet()
  one.createVisitor('Zulema')
  two.createVisitor('Berta')
  await play(3000, one, two)
  expect([seen(one, two), seen(two, one)]).toMatchObject([{ name: 'Visitor' }, { name: 'Visitor' }])
  two.player.walkTo(far)
  two.send('phrase', { phrase: 'hello', area: 'check-in' })
  two.send('emote', { emote: 'wave', area: 'check-in' })
  two.send('takeoff', { ago: 0 })
  await play(9000, one, two)
  expect(seen(one, two)!.walker.tile).toMatchObject(far)
  two.travelTo('galley')
  await play(3000, one, two)
  expect(one.getOnline()!.find(({ id }) => id === two.myId)).toMatchObject({ talent: two.VISITOR_ID, area: 'galley' })
  expect(service.sent.join()).not.toMatch(/zulema|berta/i)
})

test('a walk is one message, and the others see the same walk within a second', async () => {
  const { one, two } = await meet()
  two.player.walkTo(far)
  await play(500, one, two)
  expect(seen(one, two)!.walker.destination).toEqual(far)
  const path = new Set<string>()
  while (two.player.destination) {
    await play(20, one, two)
    const { tile } = seen(one, two)!.walker
    path.add(`${tile.x},${tile.y}`)
    expect(one.areas['check-in'].room.floor.tiles[tile.y][tile.x]).toBe('.')
  }
  expect(path.size).toBeGreaterThan(5)
  await play(500, one, two)
  expect(seen(one, two)!.walker).toMatchObject({ ...far, destination: null })
  expect(walksSent()).toEqual([{ id: two.myId, area: 'check-in', tile: far, walks: 1 }])
  // The place they stand on now changes nothing.
  await play(3000, one, two)
  expect(seen(one, two)!.walker).toMatchObject({ ...far, destination: null, facing: two.player.facing })
})

test('whoever enters during a walk sees where it ended', async () => {
  const two = await enter()
  await play(1000, two)
  two.player.walkTo(far)
  await play(600, two)
  const one = await enter()
  await play(10_000, one, two)
  expect(seen(one, two)!.walker).toMatchObject({ ...far, destination: null })
})

test('a held arrow key is told as one walk, and its end is corrected', async () => {
  const { one, two } = await meet()
  const { player } = two
  const { x, y } = player.tile
  // Three tiles to the end of the line, and the key comes up after the first.
  const end = { x: x - 3, y }
  player.walkTo({ x: x - 1, y })
  player.heading = end
  await play(300, one, two)
  expect(seen(one, two)!.walker.destination).toEqual(end)
  player.heading = null
  await play(3000, one, two)
  expect(placeOf(seen(one, two)!.walker)).toEqual({ x: x - 1, y })
  expect(walksSent().map(({ tile }) => tile)).toEqual([end, { x: x - 1, y }])
})

test('many changes of walk stay under the limit, and the last one arrives', async () => {
  const { one, two } = await meet()
  const before = sentMessages().length
  for (let i = 0; i < 100; i++) {
    two.player.walkTo(i % 2 ? far : other)
    await play(100, one, two)
  }
  expect(sentMessages().length - before).toBeLessThanOrEqual(20)
  two.player.walkTo(far)
  await play(10_000, one, two)
  expect(seen(one, two)!.walker).toMatchObject({ ...far, destination: null })
})

test('a place that arrives after a newer walk does not stop it', async () => {
  const one = await enter()
  await play(1000, one)
  const { id: _, ...presence } = one.getOnline()![0]
  const id = 'a'.repeat(32)
  const someone = service.present(id, presence)
  await play(100, one)
  service.broadcast('walk', { id, area: 'check-in', tile: far, walks: 2 })
  someone.track({ ...presence, walks: 1 })
  await play(100, one)
  expect(seen(one, { myId: id })!.walker.destination).toEqual(far)
  someone.track({ ...presence, tile: other, walks: 2 })
  await play(10_000, one)
  expect(seen(one, { myId: id })!.walker).toMatchObject({ ...other, destination: null })
})

test('after a hidden tab everyone is where they are, without frames in between', async () => {
  const { one, two } = await meet()
  two.player.walkTo(far)
  await play(10_000, two)
  one.advancePeople()
  expect(seen(one, two)!.walker).toMatchObject({ ...far, destination: null })
})

test('a lost connection leaves no ghost, and whoever comes back with another look is seen with it', async () => {
  const { one, two } = await meet()
  two.player.walkTo(far)
  await play(9000, one, two)
  service.cut({ ghosts: true })
  await play(100, one, two)
  expect(one.getPeople()).toEqual([])
  await play(5000, one, two)
  expect(one.getPeople()).toHaveLength(1)
  expect(seen(one, two)!.walker).toMatchObject({ ...far, destination: null })
  two.leave()
  two.setCurrentTalent(two.TALENT_IDS[2])
  two.connect()
  await play(1000, one, two)
  expect(one.getPeople()).toHaveLength(1)
  expect(seen(one, two)).toMatchObject({ name: two.getCurrentTalent().name.split(' ')[0], visitor: { avatar: two.getCurrentTalent().avatar } })
})

test('those who share a tile and their names are all apart, and nobody moves while they stand', async () => {
  const one = await enter()
  await play(1000, one)
  const { id: _, ...presence } = one.getOnline()![0]
  const visitors = [...'abcdef'].map((letter) => service.present(letter.repeat(32), presence))
  await play(2000, one)
  const look = () => one.getPeople().map(({ id, x, y, nameUp }) => ({ id, x, y, nameUp }))
  const before = look()
  const places = [one.player, ...before].map(({ x, y }) => `${x},${y}`)
  expect(new Set(places).size).toBe(7)
  for (const { x, y } of before) expect(Math.max(Math.abs(x - one.player.x), Math.abs(y - one.player.y))).toBeLessThan(0.5)
  expect(new Set(before.map(({ nameUp }) => nameUp)).size).toBeGreaterThan(3)
  visitors[0].track({ ...presence, avatar: { ...presence.avatar } })
  await play(3000, one)
  expect(look()).toEqual(before)
})

test('a room draws 30 people with the player, the counter counts everyone, and a free place is taken', async () => {
  const one = await enter()
  await play(1000, one)
  const { id: _, ...presence } = one.getOnline()![0]
  const visitors = Array.from({ length: 35 }, (_, i) => service.present(i.toString(16).padStart(32, '0'), presence))
  await play(1000, one)
  expect([one.getPeople().length, one.count()]).toEqual([29, 36])
  visitors[0].leave()
  await play(1000, one)
  expect([one.getPeople().length, one.count()]).toEqual([29, 35])
})

// What someone is doing, as one draws them.
async function actionOf(person?: { draw(context: CanvasRenderingContext2D, time: number): void }) {
  const { drawAvatarImage } = await import('../avatar/avatarImage.ts')
  person!.draw({} as CanvasRenderingContext2D, 1)
  return vi.mocked(drawAvatarImage).mock.lastCall![3]
}

test('an emote plays on the avatar of whoever did it after the walk in course, and the next walk stops it', async () => {
  const { one, two } = await meet()
  // At once, before the walk is told by itself.
  two.player.walkTo(far)
  two.send('emote', { emote: 'dance', area: 'check-in' })
  await play(500, one, two)
  expect(await actionOf(seen(one, two))).toBe('walk')
  await play(9000, one, two)
  expect(await actionOf(seen(one, two))).toBe('dance')
  await play(60_000, one, two)
  expect(await actionOf(seen(one, two))).toBe('dance')
  two.player.walkTo(other)
  await play(500, one, two)
  expect(await actionOf(seen(one, two))).toBe('walk')
  await play(10_000, one, two)
  expect(await actionOf(seen(one, two))).toBe('stand')
  two.send('emote', { emote: 'wave', area: 'check-in' })
  await play(200, one, two)
  expect(await actionOf(seen(one, two))).toBe('wave')
  await play(3000, one, two)
  expect(await actionOf(seen(one, two))).toBe('stand')
})

test('a dance that a walk stopped while the tab was hidden does not go on', async () => {
  const { one, two } = await meet()
  two.send('emote', { emote: 'dance', area: 'check-in' })
  await play(1000, two)
  two.player.walkTo(far)
  await play(10_000, two)
  one.advancePeople()
  expect(await actionOf(seen(one, two))).toBe('stand')
})

test('an emote right after a change of area is seen in the new one and not in the old one', async () => {
  const { one, two } = await meet()
  const three = await enter()
  await play(1000, one, two, three)
  three.travelTo('galley')
  await play(2000, one, two, three)
  two.travelTo('galley')
  while (two.getArea() !== 'galley') await play(20, one, two, three)
  two.send('emote', { emote: 'dance', area: 'galley' })
  await play(100, one, two, three)
  expect(await actionOf(seen(one, two))).toBe('stand')
  await play(900, one, two, three)
  expect(seen(one, two)).toBeUndefined()
  expect(await actionOf(seen(three, two))).toBe('dance')
})

// Another visitor, with the shared takeoff of their game.
async function enterShared(ms = 3000) {
  const game = await enter()
  const shared = await import('../features/takeoff/shared.ts')
  const takeoff = await import('../features/takeoff/takeoff.ts')
  const stop = shared.watchShared()
  leavers.push(stop)
  await pass(ms)
  return { ...game, ...shared, ...takeoff, leave: () => (stop(), game.leave()) }
}

const takeoffsSent = () => sentFrames().filter(({ payload }) => payload.event === 'takeoff' && payload.payload.ago === 0).length

test('anyone starts the takeoff for everyone, in any area, and nobody can start another for 2 minutes', async () => {
  const one = await enterShared()
  const two = await enterShared()
  two.travelTo('galley')
  await pass(2000)
  const before = new Map(saved)
  expect([one.getWait(), two.getWait()]).toEqual([0, 0])
  one.startShared()
  await pass(400)
  expect([one.getStarter(), two.getStarter()]).toEqual(['You', 'Martina'])
  expect([one.getCountdown(), two.getCountdown()]).toEqual([5, 5])
  await pass(4300)
  expect([one.getPlaying(), two.getPlaying()]).toEqual([null, null])
  await pass(600)
  for (const game of [one, two]) {
    expect(game.getPlaying()).toMatchObject({ automatic: false, others: [one.getCurrentTalent().avatar] })
    game.endTakeoff()
    game.closeTakeoff()
  }
  // Neither the steps, the flight nor the record of the automatic takeoff.
  expect(saved).toEqual(before)

  await pass(60_000 - 5300)
  expect([one.getWait(), two.getWait()]).toEqual([61, 61])
  one.startShared()
  two.startShared()
  expect(takeoffsSent()).toBe(1)
  // Someone whose game does not respect the limit.
  two.send('takeoff', { ago: 0 })
  await pass(59_000)
  two.send('takeoff', { ago: 0 })
  await pass(500)
  expect(one.getStarter()).toBeNull()
  expect(one.getWait()).toBeGreaterThan(0)
  await pass(2000)
  expect([one.getWait(), two.getWait()]).toEqual([0, 0])
  two.startShared()
  await pass(400)
  expect([one.getStarter(), two.getStarter()]).toEqual(['Martina', 'You'])
})

test('whoever joins later waits for the time left, also with another clock and without who started it', async () => {
  const one = await enterShared()
  const two = await enterShared()
  one.startShared()
  await pass(30_000)
  one.leave()
  await pass(10_000)
  vi.setSystemTime(Date.now() + 3_600_000)
  const three = await enterShared()
  expect(Math.abs(three.getWait() - two.getWait())).toBeLessThanOrEqual(1)
  expect(three.getWait()).toBeGreaterThan(70)
  two.leave()
  // From someone who was not there at the start either.
  const four = await enterShared()
  expect(Math.abs(four.getWait() - three.getWait())).toBeLessThanOrEqual(1)
  expect([three.getStarter(), four.getStarter(), three.getPlaying(), four.getPlaying()]).toEqual([null, null, null, null])
  await pass(four.getWait() * 1000 + 1000)
  expect([three.getWait(), four.getWait()]).toEqual([0, 0])
})

test('a takeoff started before hearing of the last one is called off', async () => {
  const one = await enterShared()
  one.startShared()
  await pass(30_000)
  one.closeTakeoff()
  const two = await enterShared(0)
  while (!two.getOnline()) await pass(10)
  two.startShared()
  expect(two.getStarter()).toBe('You')
  await pass(2000)
  expect(two.getStarter()).toBeNull()
  expect(Math.abs(two.getWait() - one.getWait())).toBeLessThanOrEqual(1)
  await pass(6000)
  expect([one.getPlaying(), two.getPlaying()]).toEqual([null, null])
})

test('two who press at the same moment get one takeoff', async () => {
  const one = await enterShared()
  const two = await enterShared()
  const three = await enterShared()
  one.startShared()
  two.startShared()
  const started = [one, two, three].map((game) => {
    const plays = vi.fn()
    game.subscribe(() => game.getPlaying() && plays())
    return plays
  })
  await pass(6000)
  for (const game of [one, two, three]) {
    expect(game.getPlaying()!.others).toHaveLength(2)
    game.closeTakeoff()
  }
  await pass(60_000)
  for (const plays of started) expect(plays).toHaveBeenCalledOnce()
})

test('it does not play for whoever stays or is watching another takeoff, and they wait too', async () => {
  const one = await enterShared()
  const two = await enterShared()
  const three = await enterShared()
  three.previewTakeoff()
  const preview = three.getPlaying()
  one.startShared()
  await pass(1000)
  expect(three.getStarter()).toBeNull()
  two.stayHere()
  await pass(9000)
  expect(one.getPlaying()).not.toBeNull()
  expect(two.getPlaying()).toBeNull()
  expect(three.getPlaying()).toBe(preview)
  three.closeTakeoff()
  await pass(5000)
  expect(three.getPlaying()).toBeNull()
  expect([two.getWait(), three.getWait()]).toEqual([one.getWait(), one.getWait()])
})

test('a takeoff that counts down plays without the connection, and the wait goes on when it is back', async () => {
  const one = await enterShared()
  const two = await enterShared()
  one.startShared()
  await pass(1000)
  service.mode = 'full'
  service.cut({ ghosts: true })
  await pass(5000)
  expect([one.getOnline(), two.getOnline()]).toEqual([null, null])
  expect([one.getPlaying()?.others, two.getPlaying()?.others]).toEqual([[expect.anything()], [expect.anything()]])
  service.mode = 'working'
  await pass(30_000)
  expect([one.count(), two.count()]).toEqual([2, 2])
  expect(Math.abs(one.getWait() - two.getWait())).toBeLessThanOrEqual(1)
  expect(one.getWait()).toBeGreaterThan(80)
})

test('after many messages in a row the takeoff starts for everyone a moment later', async () => {
  const one = await enterShared()
  const two = await enterShared()
  for (let i = 0; i < 30; i++) one.send('emote', { emote: 'wave', area: 'check-in' })
  one.startShared()
  expect([one.getStarter(), takeoffsSent()]).toEqual([null, 0])
  await pass(3000)
  expect([one.getStarter(), two.getStarter(), takeoffsSent()]).toEqual(['You', 'Martina', 1])
})
