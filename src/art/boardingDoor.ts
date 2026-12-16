import { opening } from '../engine/walls.ts'
import { palette } from '../ui/palette.ts'

const { metal, floor, signal, clothes, ui } = palette

// Open, onto the bridge that ends at the door of the plane. A green light blinks over it. One tile long.
export const boardingDoor = opening({
  tiles: 1,
  inside: (along, z) => along >= 0 && along < 16 && z < 42,
  frame: metal.steel,
  side: metal.steel,
  sill: signal.amber.base,
  depth: 3,
  animation: { frames: 2, frameMs: 700 },
  view(along, z, frame) {
    const fromSide = Math.min(along, 12 - along)
    if (z > 32 && z < 35 && fromSide > 4) return frame ? signal.green.shadow : signal.green.base
    if (z > 29) return metal.iron.base
    if (z < 3) return ui.navy.base
    // The walls of the bridge, with a fold.
    if (fromSide < 2) return fromSide ? metal.steel.shadow : metal.steel.base
    // The side of the plane, with its stripe, and the light of the cabin through its open door.
    if (fromSide < 4 || z > 26) return z > 10 && z < 14 ? clothes.coral.base : clothes.cream.highlight
    if (fromSide === 4 || z > 25) return metal.iron.base
    return z < 5 ? floor.navy.highlight : signal.amber.highlight
  },
})
