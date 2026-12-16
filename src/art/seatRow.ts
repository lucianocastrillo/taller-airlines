import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { steel, iron } = palette.metal
const { slate, teal } = palette.upholstery

// Three seats that share their arms.
export const seatRow = turned(['SW', 'SE', 'NE', 'NW'], {
  size: [3, 1],
  height: 26,
  base: [1, 2, 46, 11],
  parts: [
    ...[5, 38].flatMap((u): Part[] => [
      [u, 2, 0, 4, 11, 2, iron],
      [u, 6, 2, 4, 4, 3, steel],
    ]),
    [1, 4, 5, 46, 8, 2, steel],
    ...[0, 1, 2].flatMap((i): Part[] => {
      const u = 2 + 15 * i
      return [
        [u, 4, 7, 13, 10, 3, slate],
        [u, 14, 9, 13, 0, 1, slate.highlight],
        [u, 1, 7, 13, 3, 13, slate],
        [u, 1, 20, 13, 3, 4, teal],
        [u + 6, 4, 11, 1, 0, 8, slate.shadow],
        [u + 2, 1, 10, 9, 0, 8, steel],
      ]
    }),
    ...[0, 15, 30, 45].flatMap((u): Part[] => [[u, 4, 12, 2, 9, 2, steel], [u, 10, 7, 2, 2, 5, iron]]),
  ],
})
