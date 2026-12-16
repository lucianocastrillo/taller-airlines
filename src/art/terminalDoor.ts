import { opening } from '../engine/walls.ts'
import { palette } from '../ui/palette.ts'

const { laminate, floor, glass, upholstery } = palette

// Open, with the two sheets of glass to the sides. One tile long.
export const terminalDoor = opening({
  tiles: 1,
  inside: (along, z) => along >= 0 && along < 16 && z < 42,
  frame: laminate.gray,
  side: laminate.gray,
  sill: floor.mist.shadow,
  view(along, z) {
    const fromSide = Math.min(along, 15 - along)
    if (fromSide === 3) return glass.clear.highlight
    if (fromSide < 3) return (along + z) % 9 === 0 ? glass.clear.highlight : glass.clear.shadow
    return z < 1 ? floor.mist.shadow : upholstery.slate.shadow
  },
})
