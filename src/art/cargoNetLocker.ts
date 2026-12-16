import { picture, turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'
import { isRope } from './cargoPallet.ts'

const { clothes, metal } = palette

const netRows = Array.from({ length: 28 }, (_, j) => Array.from({ length: 28 }, (_, i) => (isRope(i, j) ? '#' : '.')).join(''))

// A place in the wall for bags, closed with a net.
export const cargoNetLocker = turned(['SE'], {
  size: [2, 1],
  height: 68,
  hung: true,
  parts: [
    [0, 0, 22, 32, 2, 32, metal.steel],
    [0, 2, 53, 32, 0, 1, metal.steel.highlight],
    [2, 2, 24, 28, 0, 28, metal.iron.shadow],
    [3, 2, 24, 12, 0, 16, clothes.coral],
    [3, 2, 32, 12, 0, 1, clothes.coral.highlight],
    [16, 2, 24, 13, 0, 10, clothes.azure],
    [18, 2, 34, 9, 0, 9, clothes.gold],
    ...picture(2, 2, 51, netRows, { '#': clothes.cream }),
    ...[2, 15, 28].flatMap((u): Part[] => [24, 50].map((z) => [u, 2, z, 2, 0, 2, metal.steel.highlight])),
  ],
}).SE
