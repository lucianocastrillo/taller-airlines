import { picture, turned } from '../engine/turned.ts'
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

// "TALLER AIRLINES"
export const airlineSign = turned(['SW', 'SE'], {
  size: [4, 1],
  height: 60,
  hung: true,
  parts: [
    [0, 0, 38, 64, 1, 15, brass],
    [0, 1, 52, 64, 0, 1, brass.highlight],
    [1, 1, 39, 62, 0, 13, pine],
    [1, 1, 39, 62, 0, 1, pine.shadow],
    ...picture(2, 1, 47, text, { '#': palette.clothes.cream.highlight }),
  ],
})
