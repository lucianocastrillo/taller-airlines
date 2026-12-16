import { opening } from '../engine/walls.ts'
import { palette } from '../ui/palette.ts'

const { wood, floor, glass, ui } = palette

// Open, with the two sheets of glass to the sides. One tile long.
export const terminalDoor = opening({
  tiles: 1,
  inside: (along, z) => along >= 0 && along < 16 && z < 42,
  frame: wood.oak,
  side: wood.oak,
  sill: floor.sand.shadow,
  view(along, z) {
    const fromSide = Math.min(along, 15 - along)
    if (fromSide === 3) return glass.clear.highlight
    if (fromSide < 3) return (along + z) % 9 === 0 ? glass.clear.highlight : glass.clear.shadow
    return z < 1 ? floor.sand.shadow : ui.navy.shadow
  },
})
