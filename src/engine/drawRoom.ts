import { dropShadow, outline, palette, ui } from '../ui/palette.ts'
import { characterBox, depthOrder, furnitureBox, HALF_HEIGHT, toPixels, type View } from './iso.ts'
import { hasFloor, type Character, type Placed, type Room, type Tile } from './room.ts'
import { drawSprite, top, type Sprite } from './sprite.ts'

// Half the width of each row of a character's shadow.
const CHARACTER_SHADOW = [5, 8, 9, 10, 9, 8, 5]

// Each tone of the light on the tile of a door. The sign of the door changes at the same pace, in World.module.css.
const GLOW_MS = 600

export type Marks = Record<'pointed' | 'destination' | 'refused', Tile | null>

// Returns the function that draws one moment of the room. Time is in milliseconds; a fixed time holds the animation.
export function createRoomDrawer(room: Room) {
  const { tiles, draw } = room.floor
  const floor: Sprite = {
    size: [Math.max(...tiles.map((row) => row.length)), tiles.length],
    height: 0,
    draw(context) {
      tiles.forEach((row, y) =>
        [...row].forEach((_, x) => {
          if (hasFloor(room, { x, y })) at(context, toPixels({ x, y }), () => draw(context, x, y))
        }),
      )
    },
  }
  const { walls } = room
  const background: Placed[] = [
    { x: 0, y: 0, sprite: walls.sprite },
    ...walls.alongX.map(({ at, sprite }) => ({ x: at, y: 0, sprite })),
    ...walls.alongY.map(({ at, sprite }) => ({ x: 0, y: at, sprite })),
    { x: 0, y: 0, sprite: floor },
  ]
  const objects = [...room.furniture, ...room.decor]
  const flat = objects.filter(({ sprite }) => sprite.flat)
  const standing = objects.filter(({ sprite }) => !sprite.flat)

  return (context: CanvasRenderingContext2D, view: View, characters: Character[], marks: Marks, time: number) => {
    function screen(tile: Tile) {
      const { x, y } = toPixels(tile)
      return { x: view.x + x, y: view.y + y }
    }
    function put(item: Placed, part = item.sprite.draw) {
      const { x, y } = screen(item)
      drawSprite(context, item.sprite, x, y, time, part)
    }

    context.imageSmoothingEnabled = false
    context.fillStyle = ui.ink
    context.fillRect(0, 0, context.canvas.width, context.canvas.height)
    background.forEach((item) => put(item))
    flat.forEach((item) => put(item))
    const { pointed, destination, refused } = marks
    const { amber } = palette.signal
    const glow = Math.floor(time / GLOW_MS) % 2 ? amber.highlight : amber.base
    for (const door of room.doors) {
      at(context, screen(door), () => {
        drawEdge(context, glow)
        top(context, 4, 4, 0, 8, 8, glow)
      })
    }
    if (destination) at(context, screen(destination), () => top(context, 0, 0, 0, 16, 16, palette.upholstery.teal.highlight))
    if (pointed) at(context, screen(pointed), () => drawEdge(context, ui.teal))

    // Every shadow goes before anything that stands, so it never falls on a person or a piece.
    for (const item of [background[0], ...standing]) {
      const { shadow } = item.sprite
      if (shadow) at(context, screen(item), () => top(context, shadow[0], shadow[1], 0, shadow[2], shadow[3], dropShadow))
    }
    for (const character of characters) {
      if (character.ownShadow) continue
      const { x, y } = screen(character)
      context.fillStyle = dropShadow
      CHARACTER_SHADOW.forEach((half, row) => context.fillRect(x + 2 - half, y + HALF_HEIGHT - 2 + row, 2 * half, 1))
    }

    const items = [
      ...standing.map((item) => ({ box: furnitureBox(item), draw: () => put(item) })),
      ...standing.flatMap((item) => {
        const { drawFront } = item.sprite
        return drawFront ? [{ box: furnitureBox(item, true), draw: () => put(item, drawFront) }] : []
      }),
      ...characters.map((character) => ({
        box: characterBox(character),
        draw() {
          const { x, y } = screen(character)
          at(context, { x, y: y + HALF_HEIGHT }, () => character.draw(context, time))
        },
      })),
    ]
    for (const item of depthOrder(items)) item.draw()
    // Over everything, because the piece that blocks the tile would hide it.
    if (refused) at(context, screen(refused), () => drawCross(context))
  }
}

function drawEdge(context: CanvasRenderingContext2D, color: string) {
  top(context, 0, 0, 0, 16, 2, color)
  top(context, 0, 14, 0, 16, 2, color)
  top(context, 0, 2, 0, 2, 12, color)
  top(context, 14, 2, 0, 2, 12, color)
}

function drawCross(context: CanvasRenderingContext2D) {
  for (const [color, edge] of [[outline, 1], [palette.signal.red.base, 0]] as const) {
    context.fillStyle = color
    for (let i = -4; i <= 4; i++) {
      for (const x of [i, -i]) context.fillRect(x - 1 - edge, HALF_HEIGHT + i - edge, 2 + 2 * edge, 1 + 2 * edge)
    }
  }
}

function at(context: CanvasRenderingContext2D, { x, y }: { x: number; y: number }, draw: () => void) {
  context.save()
  context.translate(x, y)
  draw()
  context.restore()
}
