import { box, left, top, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'
import { THICKNESS } from './backWalls.ts'

const { wood, sky, clothes, floor, signal, metal, glass } = palette

// The opening in the wall, and the glass seen through it, at the far side of the wall.
const OPENING = { u: 3, z: 26, width: 74, height: 33 }
const GLASS = { u: OPENING.u + THICKNESS, z: OPENING.z + THICKNESS, end: OPENING.u + OPENING.width, top: OPENING.z + OPENING.height }
const HORIZON = GLASS.z + 8
// Frames until everything is back where it started, as long as no thing moves a fraction of it.
const LOOP = 240

export const plane = [
  'ccc.........................................',
  'cccc........................................',
  'ccccc.......................................',
  'cccccc......................................',
  '.cccccwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww......',
  '.wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww....',
  '.wwwwwgwwgwwgwwgwwgwwgwwgwwgwwgwwgwwgggww...',
  '..wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww..',
  '..ccccccccccccmmmmmmmmcccccccccccccccccccc..',
  '....ssssssssssmmmmmmmsssssssssssssssssss....',
  '.............mmmmmm.........................',
  '............mmmmm.eee.......kk..............',
  '...........mmm....eee.......kk..............',
]
export const cloud = ['.....wwww.......', '..wwwwwwwwww....', '.wwwwwwwwwwwwww.', 'ssssssssssssssss']

// On the wall along x, five tiles long.
export const runwayWindow: Sprite = {
  size: [5, 1],
  height: 68,
  animation: { frames: LOOP, frameMs: 80 },
  draw(context, frame) {
    const { u, z, width, height } = OPENING
    left(context, u - 2, 0, z - 2, width + 4, height + 4, wood.birch.base)
    left(context, u - 2, 0, z + height + 1, width + 4, 1, wood.birch.highlight)
    left(context, u - 1, 0, z - 1, width + 2, height + 2, wood.birch.shadow)

    // Only what is inside the glass is visible.
    function view(u: number, z: number, width: number, height: number, color: string) {
      const start = Math.max(u, GLASS.u)
      const bottom = Math.max(z, GLASS.z)
      const visible = Math.min(u + width, GLASS.end) - start
      const rise = Math.min(z + height, GLASS.top) - bottom
      if (visible > 0 && rise > 0) left(context, start, 0, bottom, visible, rise, color)
    }
    function picture(u: number, z: number, rows: string[], colors: Record<string, string>) {
      rows.forEach((row, j) => [...row].forEach((key, i) => colors[key] && view(u + i, z - j, 1, 1, colors[key])))
    }

    view(GLASS.u, HORIZON, width, height, sky.day.base)
    view(GLASS.u, HORIZON, width, 3, sky.day.highlight)
    for (let i = 0; i < width; i += 2) view(GLASS.u + i, HORIZON + 3, 1, 1, sky.day.highlight)
    for (const [start, high] of [[20, 23], [84, 18]]) {
      picture(((start + frame / 2 + 16) | 0) % (LOOP / 2) + GLASS.u - 16, HORIZON + high, cloud, {
        w: clothes.cream.highlight,
        s: sky.day.highlight,
      })
    }
    // Grass, runway and its lights.
    view(GLASS.u, HORIZON - 2, width, 3, palette.clothes.moss.base)
    view(GLASS.u, HORIZON, width, 1, palette.clothes.moss.highlight)
    view(GLASS.u, GLASS.z, width, 6, floor.stone.shadow)
    for (let i = 2; i < width; i += 10) view(GLASS.u + i, GLASS.z + 4, 5, 1, floor.stone.highlight)

    picture(((frame + 60) % LOOP) + GLASS.u - 44, HORIZON + 9, plane, {
      c: clothes.coral.base,
      w: clothes.cream.highlight,
      s: clothes.cream.shadow,
      g: glass.smoked.shadow,
      m: metal.steel.shadow,
      e: metal.iron.base,
      k: metal.iron.shadow,
    })

    // One light at a time goes off, from left to right. In the still frame all are on.
    const off = Math.floor(frame / 5) % 8
    for (let i = 0; i < 7; i++) {
      const light = i + 1 === off ? signal.amber.shadow : signal.amber.base
      view(GLASS.u + 4 + i * 10, GLASS.z + 1, 2, 2, light)
      if (i + 1 !== off) view(GLASS.u + 4 + i * 10, GLASS.z + 2, 1, 1, signal.amber.highlight)
    }

    for (const bar of [26, 50]) {
      left(context, u + bar, 0, z, 2, height, wood.birch.base)
      left(context, u + bar + 2, 0, z, 1, height, wood.birch.shadow)
    }
    // The thickness of the wall: the side, then the sill.
    left(context, u, 0, z, THICKNESS, height, wood.birch.shadow)
    left(context, u + THICKNESS, 0, z, width - THICKNESS, THICKNESS, wood.birch.highlight)
    top(context, u, -THICKNESS, z, THICKNESS, THICKNESS, wood.birch.highlight)
    box(context, u - 3, 0, z - 4, width + 6, 2, 3, wood.birch)
  },
}
