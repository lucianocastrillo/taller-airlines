import type { Ramp } from '../ui/palette.ts'
import type { Facing } from './room.ts'
import { box, type Sprite } from './sprite.ts'

// Where it starts along u, v and z, its width, depth and height, and its color. One with no depth, width
// or height is a detail painted on a face: it hides by itself when the piece turns that face away.
// A ramp takes the light of the side it ends up on; a single color is the same on every side.
export type Part = [u: number, v: number, z: number, width: number, depth: number, height: number, color: Ramp | string]

type Piece = {
  // All as seen with the front to the bottom left (SW), where u goes from left to right along the front.
  size: [number, number]
  height: number
  // Where it touches the floor: u, v, width, depth. Its shadow falls from here.
  base?: [number, number, number, number]
  hung?: boolean
  parts: Part[]
}

// The piece turned to each facing, not mirrored: the parts change place, and each face is shaded again
// for where it looks. The parts must not go through each other.
export function turned<F extends Facing>(facings: F[], { size, height, base, hung, parts }: Piece) {
  const sprites = facings.map((facing): [F, Sprite] => {
    const along = facing === 'SW' || facing === 'NE'
    const turn = (u: number, v: number, width: number, depth: number) => turnRect(facing, size, u, v, width, depth)
    return [
      facing,
      {
        size: along ? size : [size[1], size[0]],
        height,
        shadow: base && fall(turn(...base)),
        hung,
        draw(context) {
          const placed = parts.map(([u, v, z, width, depth, height, color]): Part => {
            const [turnedU, turnedV, turnedWidth, turnedDepth] = turn(u, v, width, depth)
            return [turnedU, turnedV, z, turnedWidth, turnedDepth, height, color]
          })
          for (const [u, v, z, width, depth, height, color] of farthestFirst(placed)) {
            const ramp = typeof color === 'string' ? { highlight: color, base: color, shadow: color } : color
            box(context, u, v, z, width, depth, height, ramp)
          }
        },
      },
    ]
  })
  return Object.fromEntries(sprites) as Record<F, Sprite>
}

type Rect = [number, number, number, number]

function turnRect(facing: Facing, [tilesX, tilesY]: [number, number], u: number, v: number, width: number, depth: number): Rect {
  const endU = 16 * tilesX - u - width
  const endV = 16 * tilesY - v - depth
  if (facing === 'SW') return [u, v, width, depth]
  if (facing === 'SE') return [v, endU, depth, width]
  if (facing === 'NE') return [endU, endV, width, depth]
  return [endV, u, depth, width]
}

// The light comes from the top left whatever way the piece looks.
function fall([u, v, width, depth]: Rect): Rect {
  return [u + 3, v + 1, width, depth]
}

function isBehind([u, v, z, width, depth, height]: Part, [otherU, otherV, otherZ, otherWidth, otherDepth, otherHeight]: Part) {
  const before = u + width <= otherU || v + depth <= otherV || z + height <= otherZ
  const after = otherU + otherWidth <= u || otherV + otherDepth <= v || otherZ + otherHeight <= z
  // Both at once: neither hides the other, or both are painted on the same face, in the order of the list.
  return before && !after
}

function farthestFirst(parts: Part[]) {
  const ordered = new Set<Part>()
  const visited = new Set<Part>()
  function visit(part: Part) {
    if (visited.has(part)) return
    visited.add(part)
    for (const other of parts) if (isBehind(other, part)) visit(other)
    ordered.add(part)
  }
  parts.forEach(visit)
  return [...ordered]
}

// A picture on the front of a piece, with its top left pixel at u, z. A character without a color is left empty.
export function picture(u: number, v: number, z: number, rows: string[], colors: Record<string, Ramp | string>): Part[] {
  return rows.flatMap((row, j) =>
    // One part for each run of the same color.
    [...row.matchAll(/(.)\1*/g)].flatMap(({ 0: run, 1: key, index }): Part[] =>
      colors[key] ? [[u + index, v, z - j, run.length, 0, 1, colors[key]]] : [],
    ),
  )
}
