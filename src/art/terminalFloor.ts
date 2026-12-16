import type { Room } from '../engine/room.ts'
import { box, top } from '../engine/sprite.ts'
import type { Ramp } from '../ui/palette.ts'

// Polished tiles in two tones, with a shine on some.
export function terminalFloor(ramp: Ramp): Room['floor']['draw'] {
  return (context, x, y) => {
    const light = (x + y) % 2 === 0
    box(context, 0, 0, -6, 16, 16, 6, ramp)
    top(context, 0, 0, 0, 16, 16, ramp.shadow)
    top(context, 0, 0, 0, 15, 15, light ? ramp.highlight : ramp.base)
    if ((x * 5 + y * 3) % 7 === 0) {
      top(context, 3, 9, 0, 4, 1, light ? ramp.base : ramp.highlight)
      top(context, 5, 11, 0, 2, 1, light ? ramp.base : ramp.highlight)
    }
  }
}
