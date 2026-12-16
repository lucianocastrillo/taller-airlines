import type { Sprite } from '../engine/sprite.ts'
import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'
import { drawMate } from './mate.ts'

const { pale } = palette.laminate
const { steel, iron } = palette.metal
const { smoked } = palette.glass
const { amber, green } = palette.signal
const { cream } = palette.clothes
const { teal } = palette.upholstery

function oven(u: number): Part[] {
  return [
    [u, 13, 4, 14, 0, 18, iron],
    [u, 13, 21, 14, 0, 1, iron.highlight],
    // Knobs and a light over the door.
    [u + 2, 13, 19, 2, 0, 1, steel.highlight],
    [u + 5, 13, 19, 2, 0, 1, steel.highlight],
    [u + 11, 13, 19, 1, 0, 1, green.base],
    [u + 1, 13, 16, 12, 0, 1, steel.highlight],
    [u + 1, 13, 15, 12, 0, 1, iron.shadow],
    // The window, with a warm tray inside.
    [u + 2, 13, 6, 10, 0, 8, smoked.shadow],
    [u + 2, 13, 6, 10, 0, 3, amber.shadow],
    [u + 3, 13, 8, 8, 0, 2, amber.base],
    [u + 4, 13, 10, 2, 0, 1, amber.highlight],
    [u + 8, 13, 10, 2, 0, 1, amber.highlight],
    [u + 3, 13, 13, 3, 0, 1, smoked.highlight],
  ]
}

const counter = turned(['SW'], {
  size: [3, 1],
  height: 34,
  base: [0, 3, 48, 10],
  parts: [
    [0, 4, 0, 48, 8, 3, iron],
    [0, 3, 3, 48, 10, 20, steel],
    ...oven(1),
    ...[4, 10, 16].flatMap((z): Part[] => [
      [17, 13, z, 14, 0, 5, steel.shadow],
      [17, 13, z + 1, 13, 0, 4, steel.base],
      [17, 13, z + 4, 13, 0, 1, steel.highlight],
      [21, 13, z + 2, 6, 0, 1, steel.shadow],
      [21, 13, z + 3, 6, 0, 1, steel.highlight],
    ]),
    ...oven(33),
    [0, 2, 23, 48, 12, 3, pale],
    [0, 14, 25, 48, 0, 1, pale.highlight],
    // A meal tray and a stack of cups.
    [4, 5, 26, 14, 7, 1, teal],
    [6, 6, 27, 5, 4, 2, cream],
    [13, 7, 27, 3, 3, 3, steel],
    [40, 5, 26, 4, 4, 7, cream],
    [40, 9, 28, 4, 0, 1, cream.shadow],
    [40, 9, 30, 4, 0, 1, cream.shadow],
  ],
}).SW

// Two ovens with drawers between them. Meals are served over its top, beside a mate.
export const galleyCounter: Sprite = {
  ...counter,
  draw(context, frame) {
    counter.draw(context, frame)
    drawMate(context, 21, -5)
  },
}
