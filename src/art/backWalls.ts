import { box, left, right, type Sprite } from '../engine/sprite.ts'
import { palette, type Ramp } from '../ui/palette.ts'

const { wood, wall, floor } = palette
const HEIGHT = 68
export const THICKNESS = 6
// Boards up to here, plain wall above.
const RAIL = 18

// Both back walls, with these lengths in tiles along x and y.
export function backWalls(tilesX: number, tilesY: number, ramp: Ramp): Sprite {
  return {
    size: [tilesX, tilesY],
    height: HEIGHT,
    draw(context) {
      const endX = 16 * tilesX
      box(context, -THICKNESS, -THICKNESS, 0, endX + THICKNESS, THICKNESS, HEIGHT, ramp)
      left(context, 0, 0, HEIGHT - 3, endX, 1, ramp.shadow)
      left(context, 0, 0, 0, endX, RAIL, wall.cream.base)
      for (let u = 7; u < endX; u += 8) left(context, u, 0, 0, 1, RAIL, wall.cream.shadow)
      left(context, 0, 0, RAIL - 1, endX, 3, wood.oak.base)
      left(context, 0, 0, RAIL - 1, endX, 1, wood.oak.shadow)
      left(context, 0, 0, RAIL + 2, endX, 1, wood.oak.highlight)
      left(context, 0, 0, 0, endX, 4, wood.oak.base)
      left(context, 0, 0, 4, endX, 1, wood.oak.highlight)

      // The wall along y looks away from the light.
      const endY = 16 * tilesY
      box(context, -THICKNESS, 0, 0, THICKNESS, endY, HEIGHT, ramp)
      right(context, 0, 0, HEIGHT - 3, endY, 1, ramp.base)
      right(context, 0, 0, 0, endY, RAIL, wall.cream.shadow)
      for (let v = 7; v < endY; v += 8) right(context, 0, v, 0, 1, RAIL, floor.birch.shadow)
      right(context, 0, 0, RAIL - 1, endY, 3, wood.oak.shadow)
      right(context, 0, 0, RAIL + 2, endY, 1, wood.oak.base)
      right(context, 0, 0, 0, endY, 4, wood.oak.shadow)
      right(context, 0, 0, 4, endY, 1, wood.oak.base)
    },
  }
}
