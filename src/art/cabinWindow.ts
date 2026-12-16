import { opening } from '../engine/walls.ts'
import { palette } from '../ui/palette.ts'
import { cloudySky } from './sky.ts'

const { metal, sky } = palette
const LOOP = 60

// Columns cut from each end of the row, from the top or the bottom row in.
const ROUND = [4, 2, 1, 1]

// Oval, above the clouds. One tile long.
export const cabinWindow = opening({
  tiles: 1,
  inside(along, z) {
    const cut = ROUND[Math.min(z - 28, 50 - z)] ?? 0
    return z >= 28 && z <= 50 && along >= 1 + cut && along < 15 - cut
  },
  frame: metal.steel,
  side: metal.steel,
  sill: metal.steel.highlight,
  depth: 3,
  animation: { frames: LOOP, frameMs: 300 },
  view: cloudySky(sky.day, 22, LOOP, [[0, 43], [26, 31]]),
})
