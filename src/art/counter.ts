import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { gray, pale, slate } = palette.laminate
const { steel, iron } = palette.metal
const { teal } = palette.upholstery
const { cream } = palette.clothes

// People are served at its front; its back has the shelves. Two in a row make a longer one.
export const counter = turned(['SW', 'SE', 'NE', 'NW'], {
  size: [3, 1],
  height: 28,
  base: [0, 3, 48, 10],
  parts: [
    [0, 4, 0, 48, 8, 3, iron],
    [0, 3, 3, 48, 10, 20, gray],
    ...[1, 17, 33].flatMap((u): Part[] => [
      [u, 13, 5, 14, 0, 14, gray.shadow],
      [u + 1, 13, 5, 13, 0, 13, teal],
      [u + 1, 13, 17, 13, 0, 1, teal.highlight],
      [u, 3, 5, 14, 0, 15, slate.shadow],
      [u, 3, 12, 14, 0, 1, gray.highlight],
      [u + 2, 3, 13, 4, 0, 3, cream],
      [u + 8, 3, 5, 3, 0, 5, steel],
    ]),
    [0, 13, 20, 48, 0, 1, steel],
    [0, 2, 23, 48, 12, 3, pale],
    [0, 14, 25, 48, 0, 1, pale.highlight],
  ],
})
