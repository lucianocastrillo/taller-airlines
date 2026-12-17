import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const CLEARED = 'tomas-herrera'
const READY = 'facundo-diaz'
const HOLDING = 'camila-sosa'

const saved = new Map<string, string>()

beforeEach(() => {
  saved.clear()
  vi.stubGlobal('localStorage', { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) })
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 30, 12))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

// Opens the game with a talent, as a new visit does: only the saved data survives.
async function visit(id: string) {
  vi.resetModules()
  const data = await import('../../data/talents.ts')
  const takeoff = await import('./takeoff.ts')
  data.setCurrentTalent(id)
  const leave = takeoff.watchFlight()
  return { ...data, ...takeoff, leave, flight: () => data.getFlightState(data.getCurrentTalent()) }
}

test('a cleared flight takes off by itself once, and departs when it ends', async () => {
  const { getPlaying, endTakeoff, closeTakeoff, flight } = await visit(CLEARED)
  expect(getPlaying()).toMatchObject({ automatic: true, talent: { id: CLEARED } })
  expect(flight()).toBe('cleared')
  endTakeoff()
  expect(flight()).toBe('departed')
  expect(getPlaying()).not.toBeNull()
  closeTakeoff()
  vi.advanceTimersByTime(5000)
  expect(getPlaying()).toBeNull()
  expect((await visit(CLEARED)).getPlaying()).toBeNull()
})

test('skipping an automatic takeoff counts as played', async () => {
  const { getPlaying, closeTakeoff, flight } = await visit(CLEARED)
  closeTakeoff()
  expect([getPlaying(), flight()]).toEqual([null, 'departed'])
  expect((await visit(CLEARED)).getPlaying()).toBeNull()
})

test('leaving the game before the end does not count as played', async () => {
  const { leave, getPlaying, flight } = await visit(CLEARED)
  leave()
  expect([getPlaying(), flight()]).toEqual([null, 'cleared'])
  expect((await visit(CLEARED)).getPlaying()).not.toBeNull()
})

test('with steps missing on the start date it waits for the last one', async () => {
  const { getPlaying, setStep } = await visit(HOLDING)
  vi.advanceTimersByTime(5000)
  expect(getPlaying()).toBeNull()
  setStep(HOLDING, 'security', 'done')
  expect(getPlaying()).toBeNull()
  setStep(HOLDING, 'cargo', 'done')
  expect(getPlaying()).toMatchObject({ automatic: true, talent: { id: HOLDING } })
})

test('it plays when the start date arrives with the game open', async () => {
  const { getPlaying } = await visit(READY)
  vi.setSystemTime(new Date(2027, 0, 1, 23, 59, 50))
  vi.advanceTimersByTime(5000)
  expect(getPlaying()).toBeNull()
  vi.advanceTimersByTime(6000)
  expect(getPlaying()).toMatchObject({ automatic: true, talent: { id: READY } })
})

test.each(['previewTakeoff', 'stampedTakeoff'] as const)('%s plays for any talent and leaves every flight as it was', async (start) => {
  const { getTalents, setCurrentTalent, markTakeoffPlayed, endTakeoff, closeTakeoff, getPlaying, flight, ...page } = await visit(READY)
  markTakeoffPlayed(CLEARED)
  const states = getTalents().map(({ id }) => {
    setCurrentTalent(id)
    const before = flight()
    page[start]()
    expect(getPlaying()).toMatchObject({ automatic: false, talent: { id } })
    endTakeoff()
    closeTakeoff()
    expect(flight()).toBe(before)
    expect(getPlaying()).toBeNull()
    return before
  })
  expect(new Set(states)).toEqual(new Set(['boarding', 'departed', 'holding', 'ready']))
})

test('a flight cleared during a preview takes off after it', async () => {
  const { getPlaying, previewTakeoff, closeTakeoff, setCurrentTalent, flight } = await visit(READY)
  previewTakeoff()
  setCurrentTalent(CLEARED)
  expect(getPlaying()).toMatchObject({ automatic: false })
  closeTakeoff()
  expect(flight()).toBe('cleared')
  vi.advanceTimersByTime(1000)
  expect(getPlaying()).toMatchObject({ automatic: true, talent: { id: CLEARED } })
})
