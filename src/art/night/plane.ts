import type { Sprite } from '../../engine/sprite.ts'
import { outline, palette } from '../../ui/palette.ts'
import { planeColors } from '../pictures/aircraft.ts'

const { glass, laminate, metal, signal, upholstery } = palette
const { pale } = laminate
const { teal } = upholstery

// The plane of the airline on the ground. In floor units from its nose: u toward the tail, v toward the wing
// in front, z up. Curves do not come out of boxes, so each part says what color it has at a point, if any.
type Solid = (u: number, v: number, z: number) => string | undefined
type Part = { from: [number, number, number]; to: [number, number, number]; color: Solid }

const LENGTH = 128
const RADIUS = 10

// The Taller arrow mark.
const arrow = [
  '....###########.',
  '....############',
  '...#############',
  '..........######',
  '........#######.',
  '.......########.',
  '.....######.###.',
  '....#####..###..',
  '..#####....###..',
  '.#####.....###..',
  '.####.....###...',
  '####......###...',
]
const ARROW = { u: 112, z: 47 }

function body(u: number, v: number, z: number) {
  const ahead = Math.max(0, 22 - u) / 22
  const behind = Math.max(0, u - 88) / (LENGTH - 88)
  const radius = RADIUS * Math.sqrt(1 - ahead ** 2) * (1 - 0.75 * behind ** 1.4)
  const center = 18 - (RADIUS - radius) * (ahead ? 0.25 : -0.8)
  const up = z - center
  if (v ** 2 + up ** 2 > radius ** 2) return
  if (u > 4 && u < 11 && z > 20 && z < 24) return (u | 0) === 7 ? outline : glass.smoked.shadow
  if (v > 0 && u > 23 && u < 30 && z > 13 && z < 25) {
    return u < 24 || u > 29 || z > 24 ? pale.shadow : z > 20 && z < 23 && u > 25 && u < 28 ? signal.amber.highlight : pale.highlight
  }
  // The cabin is lit, with a few shades down.
  if (v > 0 && u > 33 && u < 106 && z > 18 && z < 22 && u % 5 < 2) {
    return Math.floor(u / 5) % 7 === 3 ? pale.shadow : z > 21 ? signal.amber.highlight : signal.amber.base
  }
  if (up > radius * 0.6) return pale.highlight
  if (z > 15) return pale.base
  if (z > 13) return teal.highlight
  return up > -radius * 0.75 ? teal.base : teal.shadow
}

// Swept back, thinner and higher toward the tip. Side is 1 for the one in front and -1 for the one behind.
function wing(side: number, root: number, chord: number, span: number, height: number, sweep: number): Part {
  return {
    from: [root, side > 0 ? 0 : -span, height - 1],
    to: [root + chord + span * sweep, side > 0 ? span : 0, height + 6],
    color(u, v, z) {
      const out = v * side
      const start = root + out * sweep
      const end = start + chord * (1 - (out / span) * 0.6)
      const floor = height + Math.floor(out * 0.08)
      if (u < start || u > end || z < floor || z > floor + 2) return
      if (z < floor + 1) return pale.shadow
      if (out > span - 3) return teal.base
      if (u < start + 2) return pale.highlight
      // The flaps.
      return Math.floor(end - u) === 4 && out < span * 0.75 ? pale.shadow : pale.base
    },
  }
}

function engine(v: number): Part {
  return {
    from: [44, v - 6, 2],
    to: [66, v + 6, 14],
    color(u, across, z) {
      const radius = u > 60 ? 3 : u < 46 ? 4.5 : 5.5
      const up = z - 8
      if ((across - v) ** 2 + up ** 2 > radius ** 2) return
      if (u < 47) return metal.steel.highlight
      if (u > 60) return metal.iron.base
      return up > 2 ? teal.highlight : up > -3 ? teal.base : teal.shadow
    },
  }
}

function wheels(u: number, v: number): Part {
  return {
    from: [u, v - 2, 0],
    to: [u + 5, v + 2, 10],
    color: (along, _, z) => (z < 5 ? (along > u + 1 && along < u + 4 && z > 1 && z < 4 ? metal.steel.shadow : metal.iron.shadow) : along > u + 1 && along < u + 4 ? metal.steel.shadow : undefined),
  }
}

const fin: Part = {
  from: [96, -1, 24],
  to: [LENGTH + 10, 1, 58],
  color(u, v, z) {
    const start = 98 + (z - 26) * 0.55
    const end = 125 + (z - 26) * 0.3
    if (u < start || u > end) return
    // Its rows stay level on the screen instead of following the slope, so the logo keeps its shape.
    const along = Math.floor(u) - ARROW.u
    if (arrow[ARROW.z - Math.floor(z) + Math.floor(along / 2)]?.[along] === '#') return planeColors.a
    return v < 0 || u < start + 1 || z > 57 ? pale.highlight : u > end - 4 ? pale.shadow : pale.base
  },
}

// From the farthest to the nearest.
const parts: Part[] = [
  wing(-1, 108, 14, 22, 20, 0.5),
  engine(-27),
  wing(-1, 48, 28, 58, 13, 0.45),
  wheels(62, -7),
  wheels(14, 0),
  wheels(62, 7),
  { from: [0, -RADIUS, 6], to: [LENGTH, RADIUS, 29], color: body },
  fin,
  wing(1, 108, 14, 22, 20, 0.5),
  engine(27),
  wing(1, 48, 28, 58, 13, 0.45),
]

// Where the nose is in the sprite.
export const NOSE = { u: 4, v: 64 }

function paint(context: CanvasRenderingContext2D) {
  const painted = new Map<string, string>()
  for (const { from, to, color } of parts) {
    const part = new Map<string, string>()
    for (let u = from[0] + 0.5; u < to[0]; u++) {
      for (let v = from[1] + 0.5; v < to[1]; v++) {
        for (let z = from[2] + 0.5; z < to[2]; z++) {
          const tone = color(u, v, z)
          if (!tone) continue
          const x = u - v
          const y = Math.floor((u + v) / 2) - Math.ceil(z)
          for (const [i, j] of [[-1, 0], [0, 0], [-1, 1], [0, 1]]) part.set(`${x + i},${y + j}`, tone)
        }
      }
    }
    // A dark line where it meets the parts behind it. The engine adds the one around the whole plane.
    for (const key of part.keys()) {
      const [x, y] = key.split(',').map(Number)
      for (const beside of [`${x - 1},${y}`, `${x + 1},${y}`, `${x},${y - 1}`, `${x},${y + 1}`]) {
        if (painted.has(beside) && !part.has(beside)) painted.set(beside, outline)
      }
    }
    for (const [key, tone] of part) painted.set(key, tone)
  }
  for (const [key, tone] of painted) {
    const [x, y] = key.split(',').map(Number)
    context.fillStyle = tone
    context.fillRect(NOSE.u - NOSE.v + x, (NOSE.u + NOSE.v) / 2 + y, 1, 1)
  }
}

export const nightPlane: Sprite = { size: [9, 8], height: 0, draw: paint }
