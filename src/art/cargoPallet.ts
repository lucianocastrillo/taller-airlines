import { box, left, right, top, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { clothes, laminate, metal, upholstery } = palette

// The diamonds of a net, seen from the front.
export const isRope = (i: number, j: number) => (i + j) % 8 === 0 || (i - j) % 8 === 0

// Boxes and trunks on a pallet, held by a net.
export const cargoPallet: Sprite = {
  size: [2, 2],
  height: 34,
  shadow: [5, 3, 28, 28],
  draw(context) {
    for (const v of [2, 14, 26]) box(context, 2, v, 0, 28, 4, 3, laminate.slate)
    box(context, 2, 2, 3, 28, 28, 2, laminate.pale)
    box(context, 3, 3, 5, 12, 26, 14, upholstery.slate)
    box(context, 15, 3, 5, 14, 26, 14, laminate.gray)
    box(context, 3, 3, 19, 16, 26, 13, upholstery.teal)
    box(context, 19, 3, 19, 10, 26, 13, laminate.pale)
    for (let i = 0; i < 26; i++) {
      for (let j = 0; j < 27; j++) {
        // Seen from above, ropes along the sides make the same diamonds.
        if (j < 26 && (i % 6 === 1 || j % 6 === 1)) top(context, 3 + i, 3 + j, 32, 1, 1, clothes.cream.base)
        if (!isRope(i, j)) continue
        left(context, 3 + i, 29, 5 + j, 1, 1, metal.steel.highlight)
        right(context, 29, 3 + i, 5 + j, 1, 1, metal.steel.base)
      }
    }
  },
}
