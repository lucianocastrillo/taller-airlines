import { pixelsAlongY, right, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { pine } = palette.upholstery
const { brass } = palette.metal

const text = [
  '### .#. #.. #.. ### ##. ... .#. ### ##. #.. ### ##. ### .##',
  '.#. #.# #.. #.. #.. #.# ... #.# .#. #.# #.. .#. #.# #.. #..',
  '.#. ### #.. #.. ##. ##. ... ### .#. ##. #.. .#. #.# ##. .#.',
  '.#. #.# #.. #.. #.. #.# ... #.# .#. #.# #.. .#. #.# #.. ..#',
  '.#. #.# ### ### ### #.# ... #.# ### #.# ### ### #.# ### ##.',
]

// "TALLER AIRLINES", on the wall along y.
export const airlineSign: Sprite = {
  size: [1, 4],
  height: 60,
  draw(context) {
    right(context, 0, 0, 38, 64, 15, brass.shadow)
    right(context, 0, 0, 52, 64, 1, brass.highlight)
    right(context, 0, 63, 38, 1, 15, brass.highlight)
    right(context, 0, 1, 39, 62, 13, pine.base)
    right(context, 0, 1, 39, 62, 1, pine.shadow)
    pixelsAlongY(context, 61, 47, text, { '#': palette.clothes.cream.highlight })
  },
}
