import { walkStep } from '../avatar/avatar.ts'
import { HALF_WIDTH } from './iso.ts'
import type { Facing, Room, Tile } from './room.ts'
import { facingTo, findRoute, sameTile, steps } from './route.ts'

// The pace of the walk animation.
export const TILE_MS = (HALF_WIDTH / walkStep.x) * walkStep.frameMs

// replaced: another walk was asked for before this one ended.
export type WalkResult = 'arrived' | 'unreachable' | 'replaced'

export type Walker = ReturnType<typeof createWalker>

export function createWalker(room: Room, start: Tile) {
  // The tiles left. The first one is being entered.
  let route: Tile[] = []
  let finish: ((result: WalkResult) => void) | undefined
  const listeners = new Set<(tile: Tile) => void>()

  const walker = {
    // Between two tiles while walking.
    x: start.x,
    y: start.y,
    facing: 'SW' as Facing,
    // The tile it stands on, or the one it is entering.
    tile: start,
    // Null when standing.
    destination: null as Tile | null,
    // Where it gets if the arrow key stays down. The others are told this while it walks, instead of every tile.
    heading: null as Tile | null,
    // Time since it left the last tile.
    stepMs: 0,

    walkTo(tile: Tile) {
      return walk((other) => sameTile(other, tile))
    },
    // Stops at the nearest of the four tiles around it.
    walkNextTo(tile: Tile) {
      return walk((other) => Math.abs(other.x - tile.x) + Math.abs(other.y - tile.y) === 1)
    },
    // Calls the listener when any walk ends at its destination, not on the tiles along the way.
    // Returns the function that stops it.
    onArrive(listener: (tile: Tile) => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    // Puts it in another room, standing. The walk it was on ends as replaced.
    enter(next: Room, { x, y }: Tile, facing: Facing) {
      room = next
      route = []
      Object.assign(walker, { x, y, facing, tile: { x, y }, destination: null, heading: null, stepMs: 0 })
      finish?.('replaced')
      finish = undefined
    },
    // Moves it. Call it once per frame, with less time than a tile takes.
    advance(ms: number) {
      if (!route.length) return
      walker.stepMs += ms
      if (walker.stepMs >= TILE_MS) {
        walker.stepMs -= TILE_MS
        route.shift()
        if (!route.length) return arrive()
        enterNext()
      }
      const { x, y } = steps[walker.facing]
      const left = 1 - walker.stepMs / TILE_MS
      walker.x = walker.tile.x - x * left
      walker.y = walker.tile.y - y * left
    },
  }

  function walk(isGoal: (tile: Tile) => boolean): Promise<WalkResult> {
    const found = findRoute(room, walker.tile, isGoal)
    if (!found) return Promise.resolve('unreachable')
    finish?.('replaced')
    return new Promise((resolve) => {
      finish = resolve
      const standing = !route.length
      route = standing ? found : [route[0], ...found]
      if (!route.length) return arrive()
      walker.destination = route.at(-1)!
      if (standing) enterNext()
    })
  }

  function enterNext() {
    walker.facing = facingTo(walker.tile, route[0])
    walker.tile = route[0]
  }

  function arrive() {
    const { tile } = walker
    walker.x = tile.x
    walker.y = tile.y
    walker.stepMs = 0
    walker.destination = null
    finish?.('arrived')
    finish = undefined
    listeners.forEach((listener) => listener(tile))
  }

  return walker
}
