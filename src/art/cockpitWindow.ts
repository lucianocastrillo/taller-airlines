import { opening } from '../engine/walls.ts'
import { palette } from '../ui/palette.ts'
import { cloudySky } from './sky.ts'

const { metal, sky, clothes } = palette
const LOOP = 160
const clouds = cloudySky(sky.day, 28, LOOP, [[4, 50], [58, 43], [112, 53]])

// The windshield: three panes with slanted sides, high over a sea of clouds. Six tiles long.
export const cockpitWindow = opening({
  tiles: 6,
  inside(along, z) {
    const slant = Math.floor((z - 26) / 3)
    return z >= 26 && z < 60 && along >= 2 + slant && along < 94 - slant
  },
  frame: metal.iron,
  side: metal.iron,
  sill: metal.iron.highlight,
  bar: (along) => (along > 30 && along < 35) || (along > 60 && along < 65),
  animation: { frames: LOOP, frameMs: 240 },
  view(along, z, frame) {
    // Two waves that fit a whole number of times in the loop.
    const x = (along - frame + LOOP) % LOOP
    const crest = 27 + Math.round(1.5 * Math.sin((x * Math.PI) / 16) + Math.sin((x * Math.PI) / 10))
    if (z > crest) return clouds(along, z, frame)
    if (z === crest) return clothes.cream.highlight
    return z > crest - 4 || (along + z) % 2 ? clothes.cream.base : sky.day.highlight
  },
})
