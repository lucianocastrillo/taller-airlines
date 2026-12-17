import type { Facing, Room, Tile } from './room.ts'

// People walk only through the sides of a tile: the art has these four directions, and no corner is ever cut.
export const steps: Record<Facing, Tile> = {
  NE: { x: 0, y: -1 },
  SE: { x: 1, y: 0 },
  SW: { x: 0, y: 1 },
  NW: { x: -1, y: 0 },
}

export function sameTile(a: Tile, b: Tile) {
  return a.x === b.x && a.y === b.y
}

// From a tile to one of the four around it.
export function facingTo(from: Tile, to: Tile) {
  const facings = Object.keys(steps) as Facing[]
  return facings.find((facing) => sameTile(to, { x: from.x + steps[facing].x, y: from.y + steps[facing].y }))!
}

export function isFree(room: Room, tile: Tile) {
  return room.floor.tiles[tile.y]?.[tile.x] === '.' && !sameTile(tile, room.crew)
}

// Where a straight walk ends: before what blocks it, or on a door.
export function straightEnd(room: Room, from: Tile, step: Tile): Tile {
  const next = { x: from.x + step.x, y: from.y + step.y }
  if (!isFree(room, next)) return from
  return room.doors.some((door) => sameTile(door, next)) ? next : straightEnd(room, next, step)
}

// The tiles to step on, in order, to reach the nearest goal. Empty when already there, null when there is no way.
export function findRoute(room: Room, from: Tile, isGoal: (tile: Tile) => boolean): Tile[] | null {
  const seen = new Set([`${from.x},${from.y}`])
  const queue = [{ tile: from, route: [] as Tile[] }]
  for (const { tile, route } of queue) {
    if (isGoal(tile)) return route
    for (const step of Object.values(steps)) {
      const next = { x: tile.x + step.x, y: tile.y + step.y }
      const key = `${next.x},${next.y}`
      if (seen.has(key) || !isFree(room, next)) continue
      // A door is only a destination: nobody leaves the room by passing in front of it.
      if (room.doors.some((door) => sameTile(door, next)) && !isGoal(next)) continue
      seen.add(key)
      queue.push({ tile: next, route: [...route, next] })
    }
  }
  return null
}
