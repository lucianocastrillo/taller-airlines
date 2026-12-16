import { opening } from '../engine/walls.ts'
import { outline, palette } from '../ui/palette.ts'
import { plane } from './pictures/aircraft.ts'
import { cloudySky } from './sky.ts'

const { wood, sky, clothes, floor, signal, metal, glass } = palette

const LOOP = 240
const HORIZON = 35
const colors: Record<string, string> = {
  c: clothes.coral.base,
  w: clothes.cream.highlight,
  s: clothes.cream.shadow,
  g: glass.smoked.shadow,
  m: metal.steel.shadow,
  e: metal.iron.base,
  k: metal.iron.shadow,
  o: outline,
  n: clothes.navy.base,
  h: clothes.navy.highlight,
}
// Beyond the plane, with the name of the airline.
const hangar = [
  'ooooooooooooooooooooooooooo',
  'ohhhhhhhhhhhhhhhhhhhhhhhhho',
  'onnnnnnnnnnnnnnnnnnnnnnnnno',
  'onnwwwnnwnnwnnnwnnnwwwnwwno',
  'onnnwnnwnwnwnnnwnnnwnnnwnwo',
  'onnnwnnwwwnwnnnwnnnwwnnwwno',
  'onnnwnnwnwnwnnnwnnnwnnnwnwo',
  'onnnwnnwnwnwwwnwwwnwwwnwnwo',
  'onnnnnnnnnnnnnnnnnnnnnnnnno',
  'ommmmmmmmmmmmmmmmmmmmmmmmmo',
  'ommkmmkmmkmmkmmkmmkmmkmmkmo',
  'ommkmmkmmkmmkmmkmmkmmkmmkmo',
  'ommkmmkmmkmmkmmkmmkmmkmmkmo',
  'ommkmmkmmkmmkmmkmmkmmkmmkmo',
  'ommkmmkmmkmmkmmkmmkmmkmmkmo',
  'ommkmmkmmkmmkmmkmmkmmkmmkmo',
  'ommkmmkmmkmmkmmkmmkmmkmmkmo',
]
const clouds = cloudySky(sky.day, HORIZON, LOOP / 2, [[18, 53], [78, 50]])

// A pixel of a picture, with its top left pixel at start, high.
function look(rows: string[], start: number, high: number, along: number, z: number) {
  return rows[high - z]?.[along - start] ?? '.'
}

// Large, over the runway, with a plane parked at the gate. Five tiles long.
export const gateWindow = opening({
  tiles: 5,
  inside: (along, z) => along >= 3 && along < 77 && z >= 24 && z < 60,
  frame: wood.birch,
  side: wood.birch,
  sill: wood.birch.highlight,
  animation: { frames: LOOP, frameMs: 100 },
  view(along, z, frame) {
    const planeAt = (i: number, j: number) => look(plane, 8, 41, along + i, z + j)
    const key = planeAt(0, 0)
    if (key !== '.') return colors[key]
    if ([[-1, 0], [1, 0], [0, -1], [0, 1]].some(([i, j]) => planeAt(i, j) !== '.')) return outline
    const behind = look(hangar, 41, 50, along, z)
    if (behind !== '.') return colors[behind]
    if (z >= HORIZON) return clouds(along, z, Math.floor(frame / 2))
    if (z === HORIZON - 1) return clothes.moss.highlight
    if (z > HORIZON - 4) return clothes.moss.base
    if (z > 27) return floor.stone.base
    // Runway lights. One at a time goes off, from left to right. In the still frame all are on.
    if (z > 24 && z < 27 && along % 8 < 2) {
      const off = Math.floor(along / 8) + 1 === Math.floor(frame / 3) % 10
      return off ? signal.amber.shadow : z === 26 ? signal.amber.highlight : signal.amber.base
    }
    return floor.stone.shadow
  },
})
