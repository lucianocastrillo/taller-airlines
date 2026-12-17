import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { Messages, Visitor } from './contract.ts'
import { createStandIn, type StandIn } from './standIn.ts'

let service: StandIn
const saved = new Map<string, string>()
const leavers: (() => void)[] = []
const problems: unknown[] = []

beforeEach(() => {
  vi.useFakeTimers()
  saved.clear()
  service = createStandIn()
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
  // Loaded before, so the time of the tests does not depend on it.
  await import('./connection.ts')
  const leave = live.connect() ?? (() => {})
  leavers.push(leave)
  return { ...live, ...travel, ...talents, areas, leave, count: () => live.getOnline()?.length }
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
  const contents: Messages = { walk: { area: 'cockpit', tile: { x, y } }, phrase: { phrase: 'hello' }, emote: { emote: 'dance' }, takeoff: {} }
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
  one.send('phrase', { phrase: 'hello', text: 'Typed by someone' } as Messages['phrase'])
  one.send('phrase', { phrase: 'Typed by someone' as 'hello' })
  one.send('emote', { emote: 'wave' })
  await pass(60_000)
  one.leave()
  await pass(1000)
  const id = expect.stringMatching(/^[0-9a-f]{32}$/)
  const place = { area: expect.any(String), tile: { x: expect.any(Number), y: expect.any(Number) } }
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
    { type: 'broadcast', event: 'phrase', payload: { id: one.myId, phrase: 'hello' } },
    { type: 'broadcast', event: 'emote', payload: { id: one.myId, emote: 'wave' } },
  ])
  expect(service.sent.join()).not.toContain(name)
})

test('one visitor sends at most 2 messages a second on average', async () => {
  const one = await enter()
  await pass(1000)
  const before = sentMessages().length
  for (let i = 0; i < 100; i++) {
    one.send('emote', { emote: 'wave' })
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
    service.broadcast('emote', { id, emote: 'wave' })
    await pass(10)
  }
  const accepted = heard.mock.calls.length
  expect(accepted).toBeLessThan(30)
  two.send('emote', { emote: 'dance' })
  await pass(100)
  expect(heard).toHaveBeenCalledTimes(accepted + 1)
  expect(heard.mock.lastCall![0].id).toBe(two.myId)
  await pass(200_000)
  service.broadcast('emote', { id, emote: 'wave' })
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
  service.broadcast('phrase', { id: 'a text in place of an id', phrase: 'hello' })
  service.broadcast('phrase', { id: 'a'.repeat(32), phrase: 'hello' })
  service.broadcast('phrase', { id: one.myId, phrase: 'hello' })
  service.broadcast('phrase', { id, phrase: 'Anything' })
  service.broadcast('emote', { id, emote: 'wave', more: 'x'.repeat(100_000) })
  service.broadcast('walk', { id, area: 'galley', tile: { x: 99, y: 99 } })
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
  two.send('phrase', { phrase: 'thanks' })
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
  one.send('emote', { emote: 'wave' })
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
  one.send('emote', { emote: 'wave' })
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
  one.send('emote', { emote: 'wave' })
  await pass(5000)
  expect([one.getOnline(), service.attempts]).toEqual([null, []])
})
