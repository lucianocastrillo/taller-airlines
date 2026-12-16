import { left, right, top, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'
import { THICKNESS } from './backWalls.ts'

const { wood, floor, signal, ui } = palette
const HEIGHT = 42

// An open door on the wall along y, with a lit sign above.
export const doorway: Sprite = {
  size: [1, 1],
  height: 60,
  draw(context) {
    right(context, 0, -2, 0, 20, HEIGHT + 3, wood.oak.shadow)
    right(context, 0, -2, HEIGHT + 2, 20, 1, wood.oak.highlight)
    right(context, 0, 17, 0, 1, HEIGHT + 2, wood.oak.base)
    right(context, 0, 0, 0, 16, HEIGHT, ui.navy.shadow)
    right(context, 0, THICKNESS, 0, 16 - THICKNESS, THICKNESS, floor.sand.shadow)
    // The side of the opening, through the thickness of the wall.
    right(context, 0, 0, 0, THICKNESS, HEIGHT, wood.oak.base)
    top(context, -THICKNESS, 0, 0, THICKNESS, THICKNESS, floor.sand.shadow)

    right(context, 0, 2, HEIGHT + 5, 12, 8, signal.green.shadow)
    right(context, 0, 3, HEIGHT + 6, 10, 6, signal.green.base)
    right(context, 0, 5, HEIGHT + 8, 6, 2, signal.green.highlight)
  },
}

// The same door on the wall along x, which looks to the light.
export const doorwayAlongX: Sprite = {
  size: [1, 1],
  height: 60,
  draw(context) {
    left(context, -2, 0, 0, 20, HEIGHT + 3, wood.oak.base)
    left(context, -2, 0, HEIGHT + 2, 20, 1, wood.oak.highlight)
    left(context, 17, 0, 0, 1, HEIGHT + 2, wood.oak.shadow)
    left(context, 0, 0, 0, 16, HEIGHT, ui.navy.shadow)
    left(context, THICKNESS, 0, 0, 16 - THICKNESS, THICKNESS, floor.sand.shadow)
    left(context, 0, 0, 0, THICKNESS, HEIGHT, wood.oak.shadow)
    top(context, 0, -THICKNESS, 0, THICKNESS, THICKNESS, floor.sand.shadow)

    left(context, 2, 0, HEIGHT + 5, 12, 8, signal.green.shadow)
    left(context, 3, 0, HEIGHT + 6, 10, 6, signal.green.base)
    left(context, 5, 0, HEIGHT + 8, 6, 2, signal.green.highlight)
  },
}
