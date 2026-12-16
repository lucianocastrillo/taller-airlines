import type { Sprite } from '../engine/sprite.ts'
import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { steel, iron } = palette.metal
const { green, amber, red } = palette.signal
const { cream, brick, charcoal } = palette.clothes

// A lever in its slot, pushed this far from the pilots.
function lever(u: number, v: number, knob: typeof cream): Part[] {
  return [
    [u, 3, 17, 2, 14, 0, iron.shadow],
    [u, v, 17, 2, 2, 7, steel],
    [u - 1, v - 1, 24, 4, 4, 3, knob],
  ]
}

function pedestalAt(frame: number) {
  const on = frame === 0
  return turned(['SW'], {
    size: [2, 2],
    height: 28,
    base: [4, 0, 24, 29],
    parts: [
      [5, 0, 0, 22, 28, 3, iron],
      [4, 0, 3, 24, 29, 14, steel],
      [6, 1, 17, 20, 26, 0, charcoal.base],
      ...lever(8, 11, brick),
      ...lever(13, 5, cream),
      ...lever(18, 5, cream),
      ...lever(23, 9, charcoal),
      ...[8, 13, 18, 23].flatMap((u, i): Part[] => [
        [u, 20, 17, 2, 2, 1, [green, amber, green, red][i]],
        [u, 24, 17, 2, 1, 1, steel],
      ]),
      [4, 29, 16, 24, 0, 1, steel.highlight],
      [6, 29, 5, 20, 0, 9, iron.shadow],
      [8, 29, 11, 9, 0, 1, green.base],
      [8, 29, 9, 12, 0, 1, green.base],
      [8, 29, 7, 6, 0, 1, green.base],
      [22, 29, 10, 2, 0, 2, on ? red.base : red.shadow],
      [22, 29, 7, 2, 0, 2, amber.base],
    ],
  }).SW
}

const frames = [pedestalAt(0), pedestalAt(1)]

// The levers of the engines, between the two pilots.
export const cockpitThrottles: Sprite = {
  ...frames[0],
  animation: { frames: 2, frameMs: 600 },
  draw: (context, frame) => frames[frame].draw(context, frame),
}
