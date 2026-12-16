import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AREA_IDS } from '../data/talents.ts'
import { areas } from './areas.ts'

const saved = new Map<string, string>()
const motion = { matches: false }

beforeEach(() => {
  saved.clear()
  motion.matches = false
  vi.useFakeTimers()
  vi.stubGlobal('window', { matchMedia: () => motion, addEventListener() {} })
  vi.stubGlobal('localStorage', { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

// Loads the game again, as a reload does.
async function load() {
  vi.resetModules()
  const travel = await import('./travel.ts')
  const { player } = await import('./player.ts')
  return { ...travel, player }
}

test('every door leads to the matching door of the next area, facing into the room', async () => {
  const { player, getArea, travelTo } = await load()
  for (const from of AREA_IDS) {
    for (const door of areas[from].room.doors) {
      travelTo(from)
      vi.runAllTimers()
      player.walkTo(door)
      while (player.destination) player.advance(100)
      vi.runAllTimers()
      expect(getArea()).toBe(door.to)
      const back = areas[door.to].room.doors.find(({ to }) => to === from)!
      expect(player).toMatchObject({ x: back.x, y: back.y, facing: back.facing, destination: null })
    }
  }
})

test('a jump appears at the entry of the area, half way through the transition', async () => {
  const { player, getArea, getPhase, travelTo, subscribe, COVER_MS } = await load()
  const changed = vi.fn()
  subscribe(changed)
  travelTo('cockpit')
  expect([getArea(), getPhase()]).toEqual(['check-in', 'covering'])
  vi.advanceTimersByTime(COVER_MS)
  expect([getArea(), getPhase()]).toEqual(['cockpit', 'uncovering'])
  expect(player.tile).toEqual(areas.cockpit.room.entry)
  vi.advanceTimersByTime(COVER_MS)
  expect(getPhase()).toBeNull()
  expect(changed).toHaveBeenCalledTimes(3)
})

test('a jump during a transition, or to the same area, does nothing', async () => {
  const { getArea, getPhase, travelTo, COVER_MS } = await load()
  travelTo('check-in')
  expect(getPhase()).toBeNull()
  travelTo('gate')
  travelTo('cargo')
  vi.advanceTimersByTime(COVER_MS)
  travelTo('cargo')
  vi.runAllTimers()
  expect(getArea()).toBe('gate')
})

test('reaching a door while a jump covers the room does not change the jump', async () => {
  const { player, getArea, travelTo } = await load()
  player.walkTo(areas['check-in'].room.doors[0])
  travelTo('cargo')
  while (player.destination) player.advance(100)
  vi.runAllTimers()
  expect(getArea()).toBe('cargo')
  expect(player.tile).toEqual(areas.cargo.room.entry)
})

test('with reduced motion the change takes no time', async () => {
  motion.matches = true
  const { getArea, getPhase, travelTo } = await load()
  travelTo('galley')
  // The fake clock counts a millisecond for each timer at zero.
  vi.advanceTimersByTime(2)
  expect([getArea(), getPhase()]).toEqual(['galley', null])
})

test('a reload keeps the area, and one that does not exist starts at the first', async () => {
  const { travelTo } = await load()
  travelTo('cargo')
  vi.runAllTimers()
  const again = await load()
  expect(again.getArea()).toBe('cargo')
  expect(again.player.tile).toEqual(areas.cargo.room.entry)
  for (const key of saved.keys()) saved.set(key, 'nowhere')
  expect((await load()).getArea()).toBe('check-in')
})
