import { expect, test } from 'vitest'
import { findRoute, sameTile } from '../../engine/route.ts'
import { checkIn } from '../../rooms/checkIn.ts'

test('every free tile can be reached from the entry, also the one where the talent talks to the crew', () => {
  const { floor, entry, crew } = checkIn
  const beside = { x: crew.x + 1, y: crew.y }
  expect(floor.tiles[beside.y][beside.x]).toBe('.')
  floor.tiles.forEach((row, y) =>
    [...row].forEach((tile, x) => {
      if (tile !== '.' || sameTile({ x, y }, crew)) return
      expect(findRoute(checkIn, entry, (goal) => sameTile(goal, { x, y })), `${x}, ${y}`).not.toBeNull()
    }),
  )
})
