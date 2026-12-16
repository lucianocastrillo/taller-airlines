import { top, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { slate, teal } = palette.upholstery

// The floor of the waiting line, with footprints that say where to stand. They walk to the top left.
export const queueLane: Sprite = {
  size: [4, 1],
  height: 0,
  flat: true,
  draw(context) {
    top(context, 1, 1, 0, 62, 14, teal.base)
    top(context, 2, 2, 0, 60, 12, slate.base)
    for (let u = 5; u < 64; u += 16) {
      for (const [from, v] of [[u, 8], [u + 2, 4]]) {
        top(context, from, v, 0, 4, 3, palette.clothes.cream.highlight)
        top(context, from + 5, v, 0, 2, 3, palette.clothes.cream.highlight)
      }
    }
  },
}
