import { box, left, right, top, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { metal, clothes } = palette

const LENGTH = 80
const TUNNEL = 14
const BAGS = [clothes.coral, clothes.azure, clothes.gold]
// Between bags. A multiple of the 6 units between slats, so the loop closes for both.
const SPACING = 30
const LOOP = SPACING * BAGS.length

// Bags come out of the tunnel at the back and go into the one at the front, one unit per frame.
export const baggageBelt: Sprite = {
  size: [5, 1],
  height: 30,
  shadow: [3, 3, 77, 13],
  animation: { frames: LOOP, frameMs: 80 },
  draw(context, frame) {
    box(context, 0, 2, 0, LENGTH, 12, 9, metal.steel)
    left(context, 0, 14, 2, LENGTH, 2, metal.steel.shadow)
    top(context, 0, 4, 9, LENGTH, 8, metal.iron.base)
    for (let u = frame % 6; u < LENGTH; u += 6) top(context, u, 4, 9, 1, 8, metal.iron.shadow)
    tunnel(context, 0)
    // The mouth the bags come out of.
    right(context, TUNNEL, 3, 9, 10, 12, metal.iron.shadow)

    BAGS.forEach((ramp, i) => {
      const u = (i * SPACING + 12 + frame) % LOOP
      // Only the part between the tunnels is visible.
      const start = Math.max(u, TUNNEL)
      const end = Math.min(u + 12, LENGTH - TUNNEL)
      if (start >= end) return
      box(context, start, 5, 9, end - start, 6, 9, ramp)
      if (u + 4 >= start && u + 8 <= end) box(context, u + 4, 7, 18, 4, 2, 2, metal.iron)
    })
    tunnel(context, LENGTH - TUNNEL)
  },
}

function tunnel(context: CanvasRenderingContext2D, u: number) {
  box(context, u, 1, 0, TUNNEL, 14, 26, metal.steel)
  left(context, u, 15, 0, 1, 26, metal.steel.highlight)
  left(context, u + 3, 15, 4, 8, 11, metal.steel.shadow)
  left(context, u + 4, 15, 4, 7, 10, metal.steel.base)
  for (let stripe = 1; stripe < TUNNEL - 2; stripe += 4) left(context, u + stripe, 15, 20, 2, 3, palette.signal.amber.base)
}
