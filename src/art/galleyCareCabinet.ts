import { picture, turned } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { cream, coral } = palette.clothes

const heart = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']

// A small cabinet with a heart, for the team that takes care of people. Low enough to go under a sign.
export const galleyCareCabinet = turned(['SW', 'SE'], {
  size: [1, 1],
  height: 68,
  hung: true,
  parts: [
    [2, 0, 26, 12, 3, 14, cream],
    [2, 3, 39, 12, 0, 1, cream.highlight],
    [2, 3, 26, 12, 0, 1, cream.shadow],
    ...picture(5, 3, 36, heart, { '#': coral }),
  ],
})
