import { opening } from '../engine/walls.ts'
import { palette } from '../ui/palette.ts'

const { metal, floor, ui, signal } = palette
const ROUND = [4, 2, 1, 1]

// Open, with round corners and a warning edge on the floor. One tile long.
export const cabinDoor = opening({
  tiles: 1,
  inside(along, z) {
    const cut = ROUND[41 - z] ?? 0
    return z < 42 && along >= cut && along < 16 - cut
  },
  frame: metal.steel,
  side: metal.steel,
  sill: signal.amber.base,
  view: (along, z) => (z < 1 ? floor.stone.shadow : z > 30 && (along + z) % 2 ? ui.navy.base : ui.navy.shadow),
})
