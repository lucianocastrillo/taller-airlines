import { turned } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { iron, steel } = palette.metal
const { coral, gold, brick } = palette.clothes

// A suitcase on its wheels, with a tag, and a bag next to it.
export const luggage = turned(['SW', 'SE', 'NE', 'NW'], {
  size: [1, 1],
  height: 28,
  base: [1, 4, 14, 8],
  parts: [
    [1, 5, 0, 2, 5, 2, iron],
    [7, 5, 0, 2, 5, 2, iron],
    [0, 4, 2, 10, 7, 15, coral],
    [2, 11, 3, 1, 0, 13, coral.shadow],
    [5, 11, 3, 1, 0, 13, coral.shadow],
    [8, 11, 3, 1, 0, 13, coral.shadow],
    [0, 11, 16, 10, 0, 1, coral.highlight],
    [3, 4, 4, 1, 0, 11, coral.shadow],
    [6, 4, 4, 1, 0, 11, coral.shadow],
    [2, 6, 17, 1, 1, 6, steel],
    [7, 6, 17, 1, 1, 6, steel],
    [2, 6, 23, 6, 1, 2, iron],
    [10, 5, 0, 5, 8, 8, gold],
    [10, 13, 5, 5, 0, 1, brick],
    [11, 13, 1, 3, 0, 3, gold.shadow],
    [10, 5, 5, 5, 0, 1, brick],
    [11, 8, 8, 3, 1, 2, brick],
  ],
})
