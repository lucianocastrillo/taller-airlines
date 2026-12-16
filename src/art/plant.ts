import { box, pixels, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { moss } = palette.upholstery
const leaves = [
  '.......HHH........',
  '.....HHbbbb..HH...',
  '..HH.Hbbbbb.Hbbb..',
  '.HbbbHbbbsbHbbbbb.',
  'HbbbbbbbbsbbbbbssH',
  'bbbsbbbbsbbbbbsbbb',
  'bbbbsbbbsbbbssbbbs',
  '.bbbbsbbsbbsbbbbs.',
  '..HHbbsbsbsbbHHs..',
  '.HbbbbbssssbbbbbH.',
  'HbbbssssbbsssbbbbH',
  'bbbsbbbbsbbbbsbbbs',
  'bbs.bbbssbbb.ssbbs',
  '.s..bbs.sbbb...ss.',
  '.....s..ssb.......',
  '........ss........',
  '........ss........',
]

export const plant: Sprite = {
  size: [1, 1],
  height: 32,
  shadow: [5, 4, 10, 9],
  draw(context) {
    box(context, 4, 4, 0, 8, 8, 9, palette.wall.terracotta)
    box(context, 3, 3, 9, 10, 10, 3, palette.wall.terracotta)
    box(context, 5, 5, 11, 6, 6, 1, palette.wood.walnut)
    pixels(context, -9, -21, leaves, { H: moss.highlight, b: moss.base, s: moss.shadow })
  },
}
