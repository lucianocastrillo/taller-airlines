import { box, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

// Its back is at the top left, so it looks to the bottom right.
export const bench: Sprite = {
  size: [1, 2],
  height: 24,
  shadow: [3, 3, 13, 28],
  draw(context) {
    for (const v of [3, 26]) box(context, 2, v, 0, 10, 3, 7, palette.metal.steel)
    box(context, 1, 2, 7, 3, 28, 16, palette.upholstery.coral)
    for (const v of [2, 16]) box(context, 4, v, 7, 10, 14, 4, palette.upholstery.coral)
  },
}
