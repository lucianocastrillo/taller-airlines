import { box, left, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { plum } = palette.upholstery
const { oak } = palette.wood

// Looks to the bottom right. Someone on its tile sits between its back and its near arm.
export const armchair: Sprite = {
  size: [1, 1],
  height: 24,
  shadow: [4, 3, 13, 13],
  draw(context) {
    box(context, 2, 2, 0, 2, 2, 3, oak)
    box(context, 12, 2, 0, 2, 2, 3, oak)
    box(context, 1, 1, 3, 4, 14, 19, plum)
    box(context, 5, 1, 3, 9, 3, 10, plum)
    box(context, 5, 4, 3, 9, 9, 5, plum)
  },
  drawFront(context) {
    box(context, 2, 13, 0, 2, 2, 3, oak)
    box(context, 12, 13, 0, 2, 2, 3, oak)
    box(context, 2, 12, 3, 12, 3, 10, plum)
    left(context, 3, 15, 11, 10, 1, plum.highlight)
  },
}
