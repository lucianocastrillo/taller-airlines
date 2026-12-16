import { expect, test } from 'vitest'
import type { Room, Tile } from './room.ts'
import { findRoute, sameTile } from './route.ts'

// S: start, G: goal, C: crew, D: a door, x: blocked.
function solve(...map: string[]) {
  const find = (letter: string): Tile => {
    const y = map.findIndex((row) => row.includes(letter))
    return { x: y < 0 ? -1 : map[y].indexOf(letter), y }
  }
  const room = {
    floor: { tiles: map.map((row) => row.replaceAll(/[SGCD]/g, '.')) },
    crew: find('C'),
    doors: [find('D')],
  } as unknown as Room
  const goal = find('G')
  return findRoute(room, find('S'), (tile) => sameTile(tile, goal))?.map(({ x, y }) => `${x},${y}`) ?? null
}

test('on an open floor it takes the fewest tiles, one side at a time', () => {
  expect(solve('S..G')).toEqual(['1,0', '2,0', '3,0'])
  const route = solve('S...', '....', '...G')!
  expect(route).toHaveLength(5)
  expect(route.at(-1)).toBe('3,2')
})

test('it goes around an obstacle, without cutting its corners', () => {
  expect(solve('.....', '.xxx.', 'SxG..', '.x...')).toEqual(
    ['0,1', '0,0', '1,0', '2,0', '3,0', '4,0', '4,1', '4,2', '3,2', '2,2'],
  )
  // Only the corners of two blocked tiles touch between the start and the goal.
  expect(solve('Sx', 'xG')).toBeNull()
  expect(solve('S.', 'xG')).toEqual(['1,0', '1,1'])
})

test('there is no route to a blocked tile, outside the floor or past a wall', () => {
  expect(solve('S.x')).toBeNull()
  expect(solve('S. .G')).toBeNull()
  expect(solve('S.x.G')).toBeNull()
})

test('the crew takes up its tile', () => {
  expect(solve('SCG')).toBeNull()
  expect(solve('SCG', '...')).toEqual(['0,1', '1,1', '2,1', '2,0'])
})

test('it goes around a door on the way to another tile', () => {
  expect(solve('SDG')).toBeNull()
  expect(solve('SDG', '...')).toEqual(['0,1', '1,1', '2,1', '2,0'])
})

test('already at the destination, the route is empty', () => {
  expect(findRoute({} as Room, { x: 1, y: 1 }, () => true)).toEqual([])
})
