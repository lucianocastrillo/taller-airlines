import { expect, test } from 'vitest'
import { areas } from '../engine/areas.ts'
import type { Room, Tile } from '../engine/room.ts'
import { findRoute, sameTile } from '../engine/route.ts'
import { TILE_MS } from '../engine/walker.ts'

test('two crew members are reached from the first entry in about 15 seconds of walking', () => {
  const { room: checkIn } = areas['check-in']
  const { room: security } = areas.security
  const toCrew = (room: Room, from: Tile) =>
    findRoute(room, from, ({ x, y }) => Math.abs(x - room.crew.x) + Math.abs(y - room.crew.y) === 1)!
  const first = toCrew(checkIn, checkIn.entry)
  const door = findRoute(checkIn, first.at(-1)!, (tile) => sameTile(tile, checkIn.doors[0]))!
  const second = toCrew(security, security.doors.find(({ to }) => to === 'check-in')!)
  expect((first.length + door.length + second.length) * TILE_MS).toBeLessThanOrEqual(15_000)
})
