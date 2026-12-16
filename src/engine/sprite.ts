import { dropShadow, outline, type Ramp } from '../ui/palette.ts'
import { HALF_HEIGHT, HALF_WIDTH } from './iso.ts'

// Art is drawn by code, in floor units: 16 to a tile, u along x, v along y, z up, all whole numbers.
// The context starts at the back corner of the sprite's first tile, on the floor.
export type Sprite = {
  // Tiles it occupies along x and y.
  size: [number, number]
  // Art pixels it rises above the floor.
  height: number
  // Lies on the floor: characters walk over it.
  flat?: boolean
  // Its flat shadow on the floor: u, v, width, depth. The engine adds the outline by itself.
  shadow?: [number, number, number, number]
  // Hangs on a wall: its flat shadow falls there instead, two pixels to the right and two down.
  hung?: boolean
  // Frame 0 is the still one, shown with reduced motion: a blinking light is on.
  animation?: { frames: number; frameMs: number }
  draw: (context: CanvasRenderingContext2D, frame: number) => void
  // The part that covers a character standing on its tiles: the near arm of a seat, the top of an arch.
  drawFront?: (context: CanvasRenderingContext2D, frame: number) => void
}

// Room around a sprite for its outline, the thickness of a wall and the slab under the floor.
const MARGIN = 10

type Paint = Sprite['draw']

// Each frame is painted once, the first time it is needed.
const images = new WeakMap<Paint, HTMLCanvasElement[]>()

// Draws one part of a sprite, with the back corner of its first tile at x, y.
export function drawSprite(context: CanvasRenderingContext2D, sprite: Sprite, x: number, y: number, time: number, part = sprite.draw) {
  const { frames, frameMs } = sprite.animation ?? { frames: 1, frameMs: 1 }
  const frame = Math.floor(time / frameMs) % frames
  if (!images.has(part)) images.set(part, [])
  const image = (images.get(part)![frame] ??= paint(sprite, part, frame))
  context.drawImage(image, x - sprite.size[1] * HALF_WIDTH - MARGIN, y - sprite.height - MARGIN)
}

function paint(sprite: Sprite, part: Paint, frame: number) {
  const [width, depth] = sprite.size
  function layer() {
    const canvas = document.createElement('canvas')
    canvas.width = (width + depth) * HALF_WIDTH + 2 * MARGIN
    canvas.height = (width + depth) * HALF_HEIGHT + sprite.height + 2 * MARGIN
    return canvas.getContext('2d')!
  }
  const art = layer()
  art.translate(depth * HALF_WIDTH + MARGIN, sprite.height + MARGIN)
  part(art, frame)

  // The silhouette of the art moved one pixel to each side, in the outline color, with the art on top.
  const result = layer()
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) result.drawImage(art.canvas, x, y)
  result.globalCompositeOperation = 'source-in'
  result.fillStyle = outline
  result.fillRect(0, 0, result.canvas.width, result.canvas.height)
  result.globalCompositeOperation = 'source-over'
  result.drawImage(art.canvas, 0, 0)
  if (!sprite.hung) return result.canvas

  const shadow = layer()
  shadow.drawImage(result.canvas, 2, 2)
  shadow.globalCompositeOperation = 'source-in'
  shadow.fillStyle = dropShadow
  shadow.fillRect(0, 0, shadow.canvas.width, shadow.canvas.height)
  shadow.globalCompositeOperation = 'source-over'
  shadow.drawImage(result.canvas, 0, 0)
  return shadow.canvas
}

// Fills one column of pixels. A pixel belongs to the shape when its center does, as in tileAt.
function column(context: CanvasRenderingContext2D, x: number, from: number, to: number) {
  const start = Math.ceil(from - 0.5)
  context.fillRect(x, start, 1, Math.ceil(to - 0.5) - start)
}

// A face that looks up.
export function top(context: CanvasRenderingContext2D, u: number, v: number, z: number, width: number, depth: number, color: string) {
  context.fillStyle = color
  const y = (u + v) / 2 - z
  for (let i = -depth; i < width; i++) {
    const center = i + 0.5
    column(context, u - v + i, y + Math.abs(center) / 2, y + Math.min(width - center / 2, depth + center / 2))
  }
}

// A face that looks to the bottom left, along u.
export function left(context: CanvasRenderingContext2D, u: number, v: number, z: number, width: number, height: number, color: string) {
  context.fillStyle = color
  for (let i = 0; i < width; i++) {
    const y = (u + v + i + 0.5) / 2 - z
    column(context, u - v + i, y - height, y)
  }
}

// A face that looks to the bottom right, along v.
export function right(context: CanvasRenderingContext2D, u: number, v: number, z: number, depth: number, height: number, color: string) {
  context.fillStyle = color
  for (let i = 0; i < depth; i++) {
    const y = (u + v + i + 0.5) / 2 - z
    column(context, u - v - i - 1, y - height, y)
  }
}

export function box(
  context: CanvasRenderingContext2D,
  u: number,
  v: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  ramp: Ramp,
) {
  top(context, u, v, z + height, width, depth, ramp.highlight)
  left(context, u, v + depth, z, width, height, ramp.base)
  right(context, u + width, v, z, depth, height, ramp.shadow)
}

// One character per pixel, from the top left corner at x, y. A character without a color is left empty.
export function pixels(context: CanvasRenderingContext2D, x: number, y: number, rows: string[], colors: Record<string, string>) {
  rows.forEach((row, j) =>
    [...row].forEach((key, i) => {
      if (!colors[key]) return
      context.fillStyle = colors[key]
      context.fillRect(x + i, y + j, 1, 1)
    }),
  )
}

// The same on a wall: the top left pixel is at u, z and each column follows the slope. This one is for the wall along x.
export function pixelsAlongX(context: CanvasRenderingContext2D, u: number, z: number, rows: string[], colors: Record<string, string>) {
  rows.forEach((row, j) => [...row].forEach((key, i) => colors[key] && left(context, u + i, 0, z - j, 1, 1, colors[key])))
}

// On the wall along y, where reading from left to right goes toward the back corner.
export function pixelsAlongY(context: CanvasRenderingContext2D, v: number, z: number, rows: string[], colors: Record<string, string>) {
  rows.forEach((row, j) => [...row].forEach((key, i) => colors[key] && right(context, 0, v - i, z - j, 1, 1, colors[key])))
}
