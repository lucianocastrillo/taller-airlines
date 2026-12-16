import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { slate } = palette.upholstery
const { gray } = palette.laminate

export const armchair = turned(['SW', 'SE', 'NE', 'NW'], {
  size: [1, 1],
  height: 24,
  base: [1, 1, 13, 13],
  parts: [
    ...[[1, 2], [12, 2], [1, 12], [12, 12]].map(([u, v]): Part => [u, v, 0, 2, 2, 3, gray]),
    [1, 1, 3, 14, 4, 19, slate],
    [4, 5, 3, 8, 9, 5, slate],
    [1, 5, 3, 3, 9, 10, slate],
    [12, 5, 3, 3, 9, 10, slate],
    [1, 6, 11, 0, 7, 1, slate.highlight],
    [15, 6, 11, 0, 7, 1, slate.highlight],
  ],
})
