import { turned } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { coral } = palette.upholstery
const { steel } = palette.metal

export const bench = turned(['SW', 'SE', 'NE', 'NW'], {
  size: [2, 1],
  height: 24,
  base: [2, 0, 28, 13],
  parts: [
    [3, 2, 0, 3, 10, 7, steel],
    [26, 2, 0, 3, 10, 7, steel],
    [2, 1, 7, 28, 3, 16, coral],
    [2, 4, 7, 14, 10, 4, coral],
    [16, 4, 7, 14, 10, 4, coral],
  ],
})
