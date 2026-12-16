import type { Ramp } from '../ui/palette.ts'
import { box, left, right, top, type Sprite } from './sprite.ts'

export const WALL_HEIGHT = 68
export const WALL_THICKNESS = 6

// The wall along x looks to the bottom left, SW, and the one along y to the bottom right, SE.
export type WallFacing = 'SW' | 'SE'
type Tone = keyof Ramp

// On the wall that looks away from the light every tone is one step darker.
const darker: Record<Tone, Tone> = { highlight: 'base', base: 'shadow', shadow: 'shadow' }

type Paint = (along: number, z: number, width: number, height: number, ramp: Ramp, tone: Tone) => void

// Both back walls, with these lengths in tiles along x and y, made of layers from the floor up: the height
// and color of each. The details are painted on the two of them, length being that of the wall in pixels.
export function thickWalls(
  tilesX: number,
  tilesY: number,
  layers: [number, Ramp][],
  details: (paint: Paint, length: number) => void,
): Sprite {
  const [endX, endY] = [16 * tilesX, 16 * tilesY]
  const T = WALL_THICKNESS
  return {
    size: [tilesX, tilesY],
    height: WALL_HEIGHT,
    shadow: [0, 0, 3, endY],
    draw(context) {
      let z = 0
      for (const [height, ramp] of layers) {
        box(context, -T, -T, z, endX + T, T, height, ramp)
        z += height
      }
      details((along, z, width, height, ramp, tone) => left(context, along, 0, z, width, height, ramp[tone]), endX)
      z = 0
      for (const [height, ramp] of layers) {
        box(context, -T, 0, z, T, endY, height, ramp)
        z += height
      }
      details((along, z, width, height, ramp, tone) => right(context, 0, along, z, width, height, ramp[darker[tone]]), endY)
      // One top for both, so no line shows where they meet.
      const lid = layers.at(-1)![1]
      top(context, -T, -T, z, endX + T, T, lid.highlight)
      top(context, -T, 0, z, T, endY, lid.highlight)
    },
  }
}

type Opening = {
  tiles: number
  // The shape of the hole: a pixel along the wall, counted from the left of the screen, and its height.
  inside: (along: number, z: number) => boolean
  frame: Ramp
  // The thickness of the wall, seen through the hole: its side and its lower edge.
  side: Ramp
  sill: string
  // How far into the wall the glass is: all of its thickness if not given.
  depth?: number
  // Bars of the frame in front of the glass.
  bar?: (along: number, z: number) => boolean
  // What is on the other side, in the same pixels as the hole.
  view: (along: number, z: number, frame: number) => string
  animation?: Sprite['animation']
}

// A hole through the wall, for a window or a door, on each of the two walls.
export function opening({ tiles, inside, frame: ramp, side, sill, depth = WALL_THICKNESS, bar, view, animation }: Opening): Record<WallFacing, Sprite> {
  const width = 16 * tiles
  const around = [-2, -1, 0, 1, 2].flatMap((i) => [-2, -1, 0, 1, 2].map((j) => [i, j]).filter(([i, j]) => i * i + j * j < 7))
  const framed = (along: number, z: number) => around.some(([i, j]) => inside(along + i, z + j))

  function on(facing: WallFacing): Sprite {
    const lit = facing === 'SW'
    // Toward the hidden side of the hole, going through the wall.
    const deeper = lit ? -1 : 1

    function frameColor(along: number, z: number) {
      if (!framed(along, z + 1)) return ramp.highlight
      if (!framed(along - 1, z)) return lit ? ramp.highlight : ramp.base
      if (!framed(along, z - 1) || !framed(along + 1, z)) return ramp.shadow
      return lit ? ramp.base : ramp.shadow
    }
    function colorAt(along: number, z: number, frame: number) {
      if (!inside(along, z)) return framed(along, z) ? frameColor(along, z) : null
      if (bar?.(along, z)) return bar(along - 1, z) ? ramp.shadow : lit ? ramp.highlight : ramp.base
      for (let i = 1; i <= depth; i++) {
        const from = along + deeper * i
        if (inside(from, z - i)) continue
        return inside(from, z - i + 1) ? sill : lit ? side.shadow : side.base
      }
      return view(along + deeper * depth, z - depth, frame)
    }

    return {
      size: lit ? [tiles, 1] : [1, tiles],
      height: WALL_HEIGHT,
      hung: true,
      animation,
      draw(context, frame) {
        for (let z = 0; z < WALL_HEIGHT; z++) {
          for (let along = -2; along < width + 2; along++) {
            const color = colorAt(along, z, frame)
            if (!color) continue
            if (lit) left(context, along, 0, z, 1, 1, color)
            else right(context, 0, width - 1 - along, z, 1, 1, color)
          }
        }
      },
    }
  }
  return { SW: on('SW'), SE: on('SE') }
}
