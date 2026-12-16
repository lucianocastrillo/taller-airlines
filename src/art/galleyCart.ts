import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { steel, iron } = palette.metal
const { teal } = palette.upholstery
const { cream, coral, gold, moss } = palette.clothes
const { red, green } = palette.signal

// The trolley that goes down the aisle: a door with its latch, the brake pedals and drinks on top.
export const galleyCart = turned(['SW', 'SE'], {
  size: [1, 1],
  height: 38,
  base: [3, 1, 10, 14],
  parts: [
    ...[3, 11].flatMap((u): Part[] => [[u, 2, 0, 2, 3, 3, iron], [u, 11, 0, 2, 3, 3, iron]]),
    [2, 1, 3, 12, 14, 23, steel],
    [3, 15, 5, 10, 0, 19, steel.shadow],
    [3, 15, 5, 9, 0, 18, steel.highlight],
    [4, 15, 5, 8, 0, 17, steel.base],
    [3, 15, 17, 10, 0, 3, teal],
    [10, 15, 11, 2, 0, 4, steel.highlight],
    [4, 15, 3, 3, 0, 1, red.base],
    [9, 15, 3, 3, 0, 1, green.base],
    // Stripe along both sides.
    [14, 2, 17, 0, 12, 3, teal],
    [2, 2, 17, 0, 12, 3, teal],
    [1, 0, 26, 14, 16, 2, iron],
    [3, 3, 28, 3, 3, 8, coral],
    [4, 4, 36, 1, 1, 2, cream],
    [8, 3, 28, 3, 3, 7, moss],
    [9, 4, 35, 1, 1, 2, cream],
    [3, 10, 28, 3, 3, 4, cream],
    [8, 9, 28, 4, 4, 3, gold],
  ],
})
