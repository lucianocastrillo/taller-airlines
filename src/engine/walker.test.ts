import { expect, test, vi } from 'vitest'
import type { Room } from './room.ts'
import { createWalker, TILE_MS } from './walker.ts'

const room = {
  floor: { tiles: ['....', '.xx.', '.x x'] },
  crew: { x: 3, y: 0 },
  doors: [],
} as unknown as Room

function start(x = 0, y = 0) {
  const walker = createWalker(room, { x, y })
  const arrived = vi.fn()
  walker.onArrive(arrived)
  return { walker, arrived }
}
const at = ({ x, y }: { x: number; y: number }) => [x, y]

test('it walks tile by tile facing each step, then stands and announces it once', async () => {
  const { walker, arrived } = start(0, 2)
  const result = walker.walkTo({ x: 1, y: 0 })
  expect(walker.destination).toEqual({ x: 1, y: 0 })

  walker.advance(TILE_MS / 2)
  expect(at(walker)).toEqual([0, 1.5])
  expect(walker.facing).toBe('NE')
  walker.advance(TILE_MS)
  walker.advance(TILE_MS)
  expect(at(walker)).toEqual([0.5, 0])
  expect(walker.facing).toBe('SE')
  expect(arrived).not.toHaveBeenCalled()

  walker.advance(TILE_MS / 2)
  expect(at(walker)).toEqual([1, 0])
  expect(walker.destination).toBeNull()
  expect(arrived.mock.calls).toEqual([[{ x: 1, y: 0 }]])
  expect(await result).toBe('arrived')
  walker.advance(TILE_MS)
  expect(at(walker)).toEqual([1, 0])
})

test('a new destination takes over from the next tile, without jumps', async () => {
  const { walker, arrived } = start()
  const first = walker.walkTo({ x: 2, y: 0 })
  walker.advance(TILE_MS / 4)
  const second = walker.walkTo({ x: 0, y: 1 })
  expect(await first).toBe('replaced')

  const path = [at(walker)]
  while (walker.destination) {
    walker.advance(TILE_MS / 4)
    path.push(at(walker))
  }
  expect(path).toEqual([
    [0.25, 0], [0.5, 0], [0.75, 0], [1, 0], [0.75, 0], [0.5, 0], [0.25, 0], [0, 0], [0, 0.25], [0, 0.5], [0, 0.75], [0, 1],
  ])
  expect(await second).toBe('arrived')
  expect(arrived).toHaveBeenCalledOnce()
})

test('what cannot be reached changes nothing, standing or walking', async () => {
  const { walker, arrived } = start()
  expect(await walker.walkTo({ x: 1, y: 1 })).toBe('unreachable')
  expect(at(walker)).toEqual([0, 0])
  expect(walker.destination).toBeNull()

  const walk = walker.walkTo({ x: 1, y: 0 })
  expect(await walker.walkTo({ x: 2, y: 2 })).toBe('unreachable')
  walker.advance(TILE_MS)
  expect(await walk).toBe('arrived')
  expect(arrived).toHaveBeenCalledOnce()
})

test('it walks next to a tile nobody can step on', async () => {
  const { walker } = start()
  const walk = walker.walkNextTo(room.crew)
  walker.advance(TILE_MS)
  walker.advance(TILE_MS)
  expect(await walk).toBe('arrived')
  expect(at(walker)).toEqual([2, 0])
  // Around this one only the far side of a blocked tile is free.
  expect(await walker.walkNextTo({ x: 3, y: 3 })).toBe('unreachable')
})

test('asked to go where it already is, it arrives at once', async () => {
  const { walker, arrived } = start()
  expect(await walker.walkTo({ x: 0, y: 0 })).toBe('arrived')
  expect(await walker.walkNextTo({ x: 0, y: 1 })).toBe('arrived')
  expect(at(walker)).toEqual([0, 0])
  expect(arrived).toHaveBeenCalledTimes(2)
})

test('a listener can start the next walk, and stops hearing when it asks', () => {
  const { walker } = start()
  const stop = walker.onArrive(() => {
    stop()
    walker.walkTo({ x: 0, y: 0 })
  })
  walker.walkTo({ x: 1, y: 0 })
  walker.advance(TILE_MS)
  expect(walker.destination).toEqual({ x: 0, y: 0 })
  walker.advance(TILE_MS)
  expect(walker.destination).toBeNull()
})

test('entering another room ends the walk, and the next one uses the new floor', async () => {
  const { walker, arrived } = start()
  const walk = walker.walkTo({ x: 2, y: 0 })
  walker.advance(TILE_MS / 2)
  walker.enter({ ...room, floor: { ...room.floor, tiles: ['x..'] } }, { x: 1, y: 0 }, 'SE')
  expect(await walk).toBe('replaced')
  walker.advance(TILE_MS)
  expect(walker).toMatchObject({ x: 1, y: 0, tile: { x: 1, y: 0 }, facing: 'SE', destination: null, stepMs: 0 })
  expect(arrived).not.toHaveBeenCalled()
  expect(await walker.walkTo({ x: 0, y: 0 })).toBe('unreachable')
  walker.walkTo({ x: 2, y: 0 })
  expect(walker.destination).toEqual({ x: 2, y: 0 })
})
