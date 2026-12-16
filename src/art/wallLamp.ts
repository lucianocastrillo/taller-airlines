import { turned } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { brass } = palette.metal
const { amber } = palette.signal

export const wallLamp = turned(['SW', 'SE'], {
  size: [1, 1],
  height: 68,
  hung: true,
  parts: [
    [6, 0, 38, 4, 1, 12, brass],
    [7, 1, 41, 2, 2, 2, brass],
    [5, 1, 43, 6, 5, 2, brass],
    [5, 1, 45, 6, 5, 8, amber],
    [6, 6, 46, 3, 0, 5, amber.highlight],
    [4, 1, 53, 8, 6, 2, brass],
  ],
})
