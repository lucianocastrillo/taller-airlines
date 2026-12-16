import { turned } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { steel, iron } = palette.metal
const { teal } = palette.upholstery

export const trashBin = turned(['SW', 'SE', 'NE', 'NW'], {
  size: [1, 1],
  height: 24,
  base: [3, 3, 10, 10],
  parts: [
    [4, 4, 0, 8, 8, 2, iron],
    [3, 3, 2, 10, 10, 13, steel],
    [3, 13, 2, 1, 0, 13, steel.highlight],
    [5, 13, 5, 6, 0, 6, teal],
    [7, 13, 7, 2, 0, 2, teal.highlight],
    [3, 3, 15, 10, 10, 6, iron],
    [5, 13, 16, 6, 0, 3, iron.shadow],
    [3, 13, 20, 10, 0, 1, iron.highlight],
    [5, 5, 21, 6, 6, 1, iron],
  ],
})
