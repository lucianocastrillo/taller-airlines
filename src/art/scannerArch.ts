import { box, left, right, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { metal, signal } = palette

// People walk along x through its middle tile, under the top.
export const scannerArch: Sprite = {
  size: [1, 3],
  height: 56,
  shadow: [6, 3, 10, 45],
  draw(context) {
    post(context, 2)
  },
  drawFront(context) {
    post(context, 37)
    box(context, 3, 2, 42, 10, 44, 10, metal.steel)
    right(context, 13, 4, 44, 40, 6, metal.iron.shadow)
    for (const v of [8, 22, 36]) {
      right(context, 13, v, 46, 4, 2, signal.green.base)
      right(context, 13, v + 2, 47, 1, 1, signal.green.highlight)
    }
    left(context, 5, 46, 44, 6, 6, metal.steel.shadow)
  },
}

function post(context: CanvasRenderingContext2D, v: number) {
  box(context, 2, v - 1, 0, 12, 11, 3, metal.iron)
  box(context, 3, v, 3, 10, 9, 39, metal.steel)
  right(context, 13, v + 3, 6, 3, 33, metal.iron.base)
  left(context, 5, v + 9, 6, 6, 33, metal.steel.highlight)
  left(context, 6, v + 9, 6, 5, 32, metal.steel.base)
}
