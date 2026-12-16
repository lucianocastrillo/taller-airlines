import { getCurrentTalent, type FlightState } from '../data/talents.ts'
import type { Sprite } from '../engine/sprite.ts'
import { picture, turned } from '../engine/turned.ts'
import { textPixels } from '../ui/fonts/pixelFont.ts'
import { palette } from '../ui/palette.ts'
import { readFlight } from '../areas/cockpit/flight.ts'

const { iron } = palette.metal
const { cream } = palette.clothes
const { slate } = palette.upholstery
const { green, amber } = palette.signal

// The texts of the boarding pass, in lines that fit.
const messages: Record<FlightState, { lines: string[]; color: string }> = {
  boarding: { lines: ['Boarding'], color: cream.highlight },
  ready: { lines: ['Ready for', 'takeoff'], color: green.base },
  holding: { lines: ['Holding for', 'clearance'], color: amber.base },
  cleared: { lines: ['Ready for', 'takeoff'], color: green.base },
  departed: { lines: ['Departed', 'Welcome', 'aboard'], color: green.base },
}

function screenWith({ state, countdown }: ReturnType<typeof readFlight>) {
  const { lines, color } = messages[state]
  const texts = [...(countdown ? [{ text: countdown, color: palette.glass.clear.base }] : []), ...lines.map((text) => ({ text, color }))]
  return turned(['SW'], {
    size: [5, 1],
    height: 68,
    hung: true,
    parts: [
      [0, 0, 22, 80, 2, 41, iron],
      [0, 2, 62, 80, 0, 1, iron.highlight],
      [1, 2, 23, 78, 0, 39, slate.shadow],
      ...texts.flatMap(({ text, color }, i) => {
        const rows = textPixels(text)
        return picture(Math.floor((81 - rows[0].length) / 2), 2, 42 + 6 * texts.length - 12 * i, rows, { '#': color })
      }),
    ],
  }).SW
}

let shown = ''
let screen: Sprite

// Hangs on the wall along x. The engine paints each draw function once, so a new reading has a new one.
export const cockpitCountdown: Sprite = {
  size: [5, 1],
  height: 68,
  hung: true,
  get draw() {
    const flight = readFlight(getCurrentTalent())
    const reading = `${flight.state} ${flight.countdown}`
    if (reading !== shown) {
      shown = reading
      screen = screenWith(flight)
    }
    return screen.draw
  },
}
