import { top, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { pine, gold } = palette.upholstery

export const rug: Sprite = {
  size: [2, 2],
  height: 0,
  flat: true,
  draw(context) {
    top(context, 2, 2, 0, 28, 28, pine.base)
    top(context, 4, 4, 0, 24, 24, gold.base)
    top(context, 5, 5, 0, 22, 22, pine.base)
    top(context, 12, 12, 0, 8, 8, pine.highlight)
  },
}
