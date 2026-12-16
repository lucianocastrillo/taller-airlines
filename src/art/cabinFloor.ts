import type { Room } from '../engine/room.ts'
import { box, top } from '../engine/sprite.ts'
import type { Ramp } from '../ui/palette.ts'

// Plates two tiles long with a raised grip.
export function cabinFloor(ramp: Ramp): Room['floor']['draw'] {
  return (context, x, y) => {
    box(context, 0, 0, -6, 16, 16, 6, ramp)
    top(context, 0, 0, 0, 16, 16, ramp.base)
    for (let u = 2; u < 16; u += 4) {
      for (let v = 2; v < 16; v += 4) {
        if ((u + v) % 8 === 4) top(context, u, v, 0, 3, 1, ramp.highlight)
        else top(context, u, v, 0, 1, 3, ramp.highlight)
      }
    }
    top(context, 0, 15, 0, 16, 1, ramp.shadow)
    if ((x + y) % 2) top(context, 15, 0, 0, 1, 16, ramp.shadow)
  }
}
