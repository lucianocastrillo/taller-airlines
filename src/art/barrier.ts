import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { brass, iron } = palette.metal
const { brick } = palette.clothes

// Two posts with a belt between them. It looks the same from both sides, so it has one facing for each wall.
export const barrier = turned(['SW', 'SE'], {
  size: [2, 1],
  height: 24,
  base: [1, 5, 29, 6],
  parts: [
    ...[1, 24].flatMap((u): Part[] => [
      [u, 4, 0, 7, 8, 1, iron],
      [u + 1, 5, 1, 5, 6, 1, brass],
      [u + 2, 6, 2, 3, 4, 15, brass],
      [u + 2, 10, 2, 1, 0, 15, brass.highlight],
      [u + 1, 5, 17, 5, 6, 4, iron],
      [u + 2, 6, 21, 3, 4, 1, brass],
    ]),
    [7, 7, 15, 18, 1, 5, brick],
    [7, 8, 19, 18, 0, 1, brick.highlight],
    [7, 8, 15, 18, 0, 1, brick.shadow],
  ],
})
