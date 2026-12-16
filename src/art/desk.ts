import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { oak, birch } = palette.wood
const { steel, iron, brass } = palette.metal
const { glass, signal, clothes } = palette

// Whoever works at it is at its front, where the screen and the drawers look.
export const desk = turned(['SW', 'SE', 'NE', 'NW'], {
  size: [2, 1],
  height: 40,
  base: [2, 3, 28, 10],
  parts: [
    [2, 3, 0, 3, 10, 18, oak],
    [5, 3, 5, 14, 2, 13, oak],
    [19, 3, 0, 11, 10, 18, oak],
    ...[1, 7, 13].flatMap((z): Part[] => [
      [20, 13, z, 9, 0, 5, oak.shadow],
      [20, 13, z + 1, 8, 0, 4, birch],
      [23, 13, z + 3, 3, 0, 1, brass.shadow],
    ]),
    [1, 2, 18, 30, 12, 3, birch],
    [1, 14, 20, 30, 0, 1, birch.highlight],
    [7, 4, 21, 8, 4, 1, iron],
    [10, 5, 22, 2, 2, 3, iron],
    [3, 5, 25, 16, 2, 11, iron],
    [4, 7, 26, 14, 0, 9, glass.smoked.shadow],
    [5, 7, 33, 6, 0, 1, signal.green.base],
    [5, 7, 31, 10, 0, 1, glass.clear.base],
    [5, 7, 29, 8, 0, 1, glass.clear.base],
    [14, 7, 27, 3, 0, 2, signal.amber.base],
    [9, 5, 30, 4, 0, 2, steel],
    [5, 9, 21, 11, 4, 1, steel],
    [6, 10, 22, 9, 2, 0, steel.shadow],
    [22, 5, 21, 6, 7, 1, clothes.cream],
    [23, 7, 22, 4, 1, 0, clothes.cream.shadow],
    [23, 9, 22, 3, 1, 0, clothes.cream.shadow],
  ],
})
