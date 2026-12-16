import { box, left, top, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { wood, metal, glass, upholstery } = palette

// Its front looks to the bottom left.
export const desk: Sprite = {
  size: [3, 1],
  height: 36,
  shadow: [4, 3, 44, 12],
  draw(context) {
    box(context, 2, 3, 0, 42, 10, 20, wood.oak)
    for (const u of [5, 18, 31]) {
      left(context, u, 13, 4, 10, 13, wood.oak.shadow)
      left(context, u + 1, 13, 4, 9, 12, upholstery.pine.base)
    }
    box(context, 1, 2, 20, 44, 12, 3, wood.birch)
    // Screen, seen from behind.
    box(context, 13, 7, 23, 4, 3, 2, metal.iron)
    box(context, 9, 7, 25, 12, 2, 9, metal.iron)
    left(context, 11, 9, 27, 8, 5, metal.iron.shadow)
    // Bell and papers.
    box(context, 30, 7, 23, 4, 4, 2, metal.brass)
    top(context, 36, 5, 23, 6, 6, glass.clear.highlight)
    top(context, 37, 7, 23, 4, 1, glass.clear.shadow)
  },
}
