import type { Room } from '../engine/room.ts'
import { box, top } from '../engine/sprite.ts'
import type { Ramp } from '../ui/palette.ts'

// Plain tiles in two tones.
export function tiledFloor(ramp: Ramp): Room['floor']['draw'] {
  return (context, x, y) => {
    box(context, 0, 0, -6, 16, 16, 6, ramp)
    top(context, 0, 0, 0, 16, 16, ramp.shadow)
    top(context, 0, 0, 0, 15, 15, (x + y) % 2 ? ramp.base : ramp.highlight)
  }
}
