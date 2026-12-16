import { opening } from '../engine/walls.ts'
import { palette } from '../ui/palette.ts'
import { cloudySky } from './sky.ts'

const { wood, sky, clothes, floor, signal, metal, glass } = palette

const LOOP = 240
const HORIZON = 32
const plane = [
  'ccc.........................................',
  'cccc........................................',
  'ccccc.......................................',
  'cccccc......................................',
  '.cccccwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww......',
  '.wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww....',
  '.wwwwwgwwgwwgwwgwwgwwgwwgwwgwwgwwgwwgggww...',
  '..wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww..',
  '..ccccccccccccmmmmmmmmcccccccccccccccccccc..',
  '....ssssssssssmmmmmmmsssssssssssssssssss....',
  '.............mmmmmm.........................',
  '............mmmmm.eee.......kk..............',
  '...........mmm....eee.......kk..............',
]
const planeColors: Record<string, string> = {
  c: clothes.coral.base,
  w: clothes.cream.highlight,
  s: clothes.cream.shadow,
  g: glass.smoked.shadow,
  m: metal.steel.shadow,
  e: metal.iron.base,
  k: metal.iron.shadow,
}
const clouds = cloudySky(sky.day, HORIZON, LOOP / 2, [[14, 55], [68, 49]])

// Large, over the runway. Five tiles long.
export const terminalWindow = opening({
  tiles: 5,
  inside: (along, z) => along >= 3 && along < 77 && z >= 24 && z < 60,
  frame: wood.birch,
  side: wood.birch,
  sill: wood.birch.highlight,
  bar: (along) => (along > 25 && along < 29) || (along > 50 && along < 54),
  animation: { frames: LOOP, frameMs: 100 },
  view(along, z, frame) {
    const key = plane[HORIZON + 8 - z]?.[(along - 6 + LOOP - ((frame + 60) % LOOP) + 44) % LOOP]
    if (key && planeColors[key]) return planeColors[key]
    if (z >= HORIZON) return clouds(along, z, Math.floor(frame / 2))
    if (z === HORIZON - 1) return clothes.moss.highlight
    if (z > HORIZON - 4) return clothes.moss.base
    // Runway lights. One at a time goes off, from left to right. In the still frame all are on.
    if (z === HORIZON - 7 && along % 8 < 2) {
      const off = Math.floor(along / 8) + 1 === Math.floor(frame / 5) % 12
      return off ? signal.amber.shadow : along % 8 ? signal.amber.base : signal.amber.highlight
    }
    if (z === HORIZON - 5 && along % 10 < 5) return floor.stone.highlight
    return floor.stone.shadow
  },
})
