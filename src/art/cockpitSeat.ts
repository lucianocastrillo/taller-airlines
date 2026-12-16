import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { steel, iron } = palette.metal
const { navy, gold } = palette.upholstery
const { cream, coral } = palette.clothes

// On its rail, with a headrest, arms and a harness. It looks at the windshield, so its back is what is seen.
export const cockpitSeat = turned(['NE'], {
  size: [1, 1],
  height: 26,
  base: [1, 1, 14, 13],
  parts: [
    [3, 1, 0, 2, 14, 2, iron],
    [11, 1, 0, 2, 14, 2, iron],
    [5, 5, 2, 6, 6, 4, iron],
    [2, 5, 6, 12, 10, 4, navy],
    [2, 2, 6, 12, 3, 12, navy],
    // The shell of the back, with a pocket for the charts.
    [3, 2, 8, 10, 0, 10, steel.base],
    [3, 2, 8, 10, 0, 1, steel.shadow],
    [3, 2, 17, 10, 0, 1, steel.highlight],
    [4, 2, 13, 8, 0, 3, cream.base],
    [6, 2, 14, 4, 0, 1, coral.base],
    [4, 2, 9, 8, 0, 4, navy.base],
    [4, 2, 12, 8, 0, 1, navy.highlight],
    // Where the harness comes over the top.
    ...[3, 11].map((u): Part => [u, 2, 18, 2, 3, 1, gold]),
    [6, 3, 18, 4, 1, 1, steel],
    [4, 2, 19, 8, 3, 5, cream],
    ...[0, 14].flatMap((u): Part[] => [
      [u, 5, 12, 2, 8, 2, steel],
      [u, 5, 6, 2, 2, 6, iron],
    ]),
  ],
})
