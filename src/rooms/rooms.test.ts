import { expect, test } from 'vitest'
import { pieces, sets } from '../art/sample/pieces.ts'
import { hasFloor, type Room } from '../engine/room.ts'
import { findRoute, sameTile, steps } from '../engine/route.ts'
import type { Sprite } from '../engine/sprite.ts'
import { cssColors, palette } from '../ui/palette.ts'

const files = import.meta.glob<Record<string, Room>>(['./*.ts', '!./*.test.ts'], { eager: true })
const rooms = Object.values(files).flatMap((file) => Object.values(file))
const colors = new Set(Object.values(cssColors))

// Stands for the canvas. It only has flat rectangles, so art that uses gradients, curves or images fails too.
function checkedContext(name: string, used = new Set<string>()) {
  const context = {
    fillStyle: 'no color',
    fillRect(...numbers: number[]) {
      if (!colors.has(context.fillStyle)) throw new Error(`${name} uses ${context.fillStyle}, which is not in the palette`)
      used.add(context.fillStyle)
      if (!numbers.every(Number.isInteger)) throw new Error(`${name} draws on part of a pixel: ${numbers}`)
    },
  }
  return context as unknown as CanvasRenderingContext2D
}

// Returns the colors it uses.
function checkSprite(sprite: Sprite, name: string) {
  const used = new Set<string>()
  for (let frame = 0; frame < (sprite.animation?.frames ?? 1); frame++) {
    sprite.draw(checkedContext(name, used), frame)
    sprite.drawFront?.(checkedContext(name, used), frame)
  }
  return used
}

test.each([...rooms, ...Object.values(sets)])('all the art of room $id uses only palette colors, on whole pixels', (room) => {
  const { walls } = room
  checkSprite(walls.sprite, 'the walls')
  for (const { at, sprite } of walls.alongX) checkSprite(sprite, `what hangs along x at ${at}`)
  for (const { at, sprite } of walls.alongY) checkSprite(sprite, `what hangs along y at ${at}`)
  for (const { x, y, sprite } of [...room.furniture, ...room.decor]) checkSprite(sprite, `the piece at ${x}, ${y}`)
  room.floor.tiles.forEach((row, y) => [...row].forEach((_, x) => room.floor.draw(checkedContext('floor'), x, y)))
})

test.each(pieces)('$name uses only palette colors in every facing, with its three tones and a shadow', ({ name, sprites }) => {
  for (const [facing, sprite] of Object.entries(sprites)) {
    const used = checkSprite(sprite, `${name} ${facing}`)
    // Only one face of it is seen.
    if (sprite.flat) continue
    const ramps = Object.values(palette).flatMap((ramps) => Object.values(ramps))
    expect(ramps.some((ramp) => Object.values(ramp).every((color) => used.has(color))), `${facing} has the three tones`).toBe(true)
    expect(sprite.shadow ?? sprite.hung, `${facing} has a shadow`).toBeTruthy()
  }
})

test('art with any other color fails the check', () => {
  const stray = (color: string): Sprite => ({
    size: [1, 1],
    height: 0,
    draw(context) {
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
    },
  })
  expect(() => checkSprite(stray('red'), 'stray')).toThrow('not in the palette')
  expect(() => checkSprite(stray(cssColors.outline), 'fine')).not.toThrow()
})

test.each(rooms)('room $id is consistent', (room) => {
  const tileOf = (x: number, y: number) => room.floor.tiles[y]?.[x]

  for (const { x, y } of [room.entry, room.crew, ...room.doors]) expect(tileOf(x, y), `${x}, ${y} is walkable`).toBe('.')

  expect(sameTile(room.entry, room.crew), 'the entry is free').toBe(false)
  for (const door of room.doors) {
    expect(door.facing === 'SE' ? door.x : door.y, 'a door is on its back wall').toBe(0)
    expect(sameTile(door, room.crew), 'the door is free').toBe(false)
    // Walking up to the crew must not leave the room.
    expect(Math.abs(door.x - room.crew.x) + Math.abs(door.y - room.crew.y), 'the crew is not beside a door').toBeGreaterThan(1)
    const inside = { x: door.x + steps[door.facing].x, y: door.y + steps[door.facing].y }
    for (const from of [room.entry, ...room.doors]) {
      expect(findRoute(room, from, (tile) => sameTile(tile, door)), `there is a way to the door to ${door.to}`).not.toBeNull()
      expect(findRoute(room, from, (tile) => sameTile(tile, inside)), 'the tile in front of it is free').not.toBeNull()
    }
  }

  const { sprite: wallSprite, alongX, alongY } = room.walls
  for (const { at, sprite } of alongX) expect(at + sprite.size[0], 'it fits on the wall').toBeLessThanOrEqual(wallSprite.size[0])
  for (const { at, sprite } of alongY) expect(at + sprite.size[1], 'it fits on the wall').toBeLessThanOrEqual(wallSprite.size[1])

  const taken = new Set<string>()
  for (const { x, y, sprite } of [...room.furniture, ...room.decor]) {
    for (let i = x; i < x + sprite.size[0]; i++) {
      for (let j = y; j < y + sprite.size[1]; j++) {
        expect(hasFloor(room, { x: i, y: j }), `${i}, ${j} has floor`).toBe(true)
        if (sprite.flat) continue
        // Only a piece with a front part can have someone on its tiles.
        if (!sprite.drawFront) expect(tileOf(i, j), `${i}, ${j} is under furniture, so it is blocked`).toBe('x')
        expect(taken, 'two pieces share a tile').not.toContain(`${i},${j}`)
        taken.add(`${i},${j}`)
      }
    }
  }
})
