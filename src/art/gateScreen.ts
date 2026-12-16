import type { Sprite } from '../engine/sprite.ts'
import { picture, turned, type Part } from '../engine/turned.ts'
import { textPixels } from '../ui/fonts/pixelFont.ts'
import { palette } from '../ui/palette.ts'

const { iron } = palette.metal
const { slate } = palette.upholstery
const { green, amber } = palette.signal

const text = textPixels('Boarding')

function screen(light: string) {
  return turned(['SW', 'SE'], {
    size: [4, 1],
    height: 44,
    hung: true,
    parts: [
      [2, 0, 22, 60, 2, 21, iron],
      [2, 2, 42, 60, 0, 1, iron.highlight],
      [3, 2, 23, 58, 0, 19, slate.shadow],
      ...picture(4, 2, 40, text, { '#': amber.base }),
      ...[5, 15, 24, 34, 43, 53].map((u): Part => [u, 2, 25, 6, 0, 2, light]),
    ],
  })
}

const on = screen(green.base)
const off = screen(green.shadow)

function blinking(facing: 'SW' | 'SE'): Sprite {
  return {
    ...on[facing],
    animation: { frames: 2, frameMs: 700 },
    draw: (context, frame) => (frame ? off : on)[facing].draw(context, frame),
  }
}

// Says that the flight is boarding, over a row of lights that blink. It fits under a sign. Four tiles long.
export const gateScreen = { SW: blinking('SW'), SE: blinking('SE') }
