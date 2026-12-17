import { expect, test } from 'vitest'
import { characterBox, depthOrder, doorAt, furnitureBox, scaleFor, tileAt, toPixels, viewOf } from './iso.ts'
import type { Room } from './room.ts'
import type { Sprite } from './sprite.ts'

function roomOf(tiles: string[], wallHeight = 0): Room {
  return {
    id: 'test',
    floor: { tiles, draw() {} },
    walls: { sprite: { size: [1, 1], height: wallHeight, draw() {} }, alongX: [], alongY: [] },
    furniture: [],
    decor: [],
    entry: { x: 0, y: 0 },
    doors: [],
    crew: { x: 0, y: 0, facing: 'SE', id: 'nobody' },
  }
}

const room = roomOf(['...', '.x ', '...'])

// Scale 2 is any whole density; 2.4 is a density of 1.25, with 3 device pixels per art pixel.
test.each([2, 2.4])('a point maps to the tile under it, at a scale of %s', (scale) => {
  const view = { x: 100, y: 50, scale }
  // The middle of an art pixel, counted from the back corner of a tile.
  const at = (tile: { x: number; y: number }, x: number, y: number) => {
    const corner = toPixels(tile)
    return tileAt(room, view, (view.x + corner.x + x + 0.5) * scale, (view.y + corner.y + y + 0.5) * scale)
  }

  for (const tile of [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 2 }, { x: 2, y: 2 }]) {
    expect(at(tile, 0, 8), 'center').toEqual(tile)
    // The outermost pixels of the diamond.
    expect(at(tile, 0, 0), 'back corner').toEqual(tile)
    expect(at(tile, -1, 15), 'front corner').toEqual(tile)
    expect(at(tile, -15, 7), 'left corner').toEqual(tile)
    expect(at(tile, 14, 8), 'right corner').toEqual(tile)
  }

  // One pixel across each edge of the middle tile.
  expect(at({ x: 1, y: 1 }, -9, 3)).toEqual({ x: 0, y: 1 })
  expect(at({ x: 1, y: 1 }, 8, 3)).toEqual({ x: 1, y: 0 })
  expect(at({ x: 1, y: 1 }, -9, 12)).toEqual({ x: 1, y: 2 })

  // Past the outer edges, and on a hole in the floor.
  expect(at({ x: 0, y: 0 }, -9, 3)).toBeNull()
  expect(at({ x: 0, y: 0 }, 8, 3)).toBeNull()
  expect(at({ x: 2, y: 2 }, -9, 12)).toBeNull()
  expect(at({ x: 2, y: 2 }, 8, 12)).toBeNull()
  expect(at({ x: 2, y: 1 }, 0, 8)).toBeNull()
})

test('a point on a doorway maps to the tile of its door', () => {
  const doors: Room['doors'] = [
    { x: 2, y: 0, to: 'gate', facing: 'SW' },
    { x: 0, y: 1, to: 'cargo', facing: 'SE' },
  ]
  const view = { x: 100, y: 80, scale: 2 }
  const at = (tile: { x: number; y: number }, x: number, y: number) => {
    const corner = toPixels(tile)
    return doorAt({ ...room, doors }, view, (view.x + corner.x + x + 0.5) * 2, (view.y + corner.y + y + 0.5) * 2)
  }
  // The one along x goes to the right of the back corner of its tile, and the one along y to the left.
  for (const y of [2, -50]) {
    expect(at(doors[0], 8, y)).toEqual({ x: 2, y: 0 })
    expect(at(doors[0], -8, y)).toBeNull()
    expect(at(doors[1], -8, y)).toEqual({ x: 0, y: 1 })
    expect(at(doors[1], 8, y)).toBeNull()
  }
  expect(at(doors[0], 8, -60)).toBeNull()
  expect(at(doors[0], 8, 8)).toBeNull()
})

test('an art pixel always takes a whole number of device pixels, 2 CSS pixels when possible', () => {
  for (const density of [1, 1.5, 2, 3]) expect(scaleFor(density)).toBe(2)
  for (const density of [0.5, 1.1, 1.25, 1.75, 2.625]) {
    const devicePixels = scaleFor(density) * density
    expect(devicePixels).toBeCloseTo(Math.round(devicePixels))
    expect(devicePixels).toBeGreaterThanOrEqual(1)
  }
})

test('a room smaller than the screen is centered, wherever the focus is', () => {
  // 3 x 3 tiles are 96 x 48 art pixels, plus the wall above.
  const small = roomOf(['...', '...', '...'], 20)
  for (const focus of [{ x: 0, y: 0 }, { x: 2, y: 2 }]) {
    expect(viewOf(small, focus, 200, 168, 2)).toEqual({ x: 100, y: 70, scale: 2 })
  }
})

test('a room larger than the screen follows the focus, and stops at its edges', () => {
  // 320 x 160 art pixels, and 8 more on each side for the thickness of walls and floor.
  const large = roomOf(Array(10).fill('.'.repeat(10)))
  const middle = viewOf(large, { x: 5, y: 4 }, 100, 60, 2)
  const center = toPixels({ x: 5.5, y: 4.5 })
  expect([middle.x + center.x, middle.y + center.y]).toEqual([50, 30])

  // Back corner: the edge of the room meets the top of the screen. Front corner: the same at the bottom.
  expect(viewOf(large, { x: 0, y: 0 }, 100, 60, 2)).toMatchObject({ x: 50, y: 8 })
  expect(viewOf(large, { x: 9, y: 9 }, 100, 60, 2)).toMatchObject({ x: 50, y: 60 - 168 })
  // Right and left corners.
  expect(viewOf(large, { x: 9, y: 0 }, 100, 60, 2).x).toBe(100 - 168)
  expect(viewOf(large, { x: 0, y: 9 }, 100, 60, 2).x).toBe(168)
  // It follows only where the room does not fit.
  expect(viewOf(large, { x: 9, y: 0 }, 400, 60, 2).x).toBe(200)
})

test('what is nearer is drawn later, also next to pieces longer than a tile', () => {
  const pieces = {
    desk: { x: 2, y: 4, width: 6, depth: 1 },
    shelf: { x: 8, y: 0, width: 1, depth: 6 },
    behindLeft: characterBox({ x: 2, y: 3 }),
    behindRight: characterBox({ x: 7, y: 3 }),
    frontLeft: characterBox({ x: 2, y: 5 }),
    frontRight: characterBox({ x: 7, y: 5 }),
    walkingBehind: characterBox({ x: 4.5, y: 3 }),
    walkingInFront: characterBox({ x: 4.5, y: 5 }),
  }
  const items = Object.entries(pieces).map(([name, box]) => ({ name, box }))
  for (const list of [items, items.toReversed()]) {
    const order = depthOrder(list).map(({ name }) => name)
    expect(order).toHaveLength(items.length)
    const place = (name: keyof typeof pieces) => order.indexOf(name)
    for (const name of ['behindLeft', 'behindRight', 'walkingBehind'] as const) expect(place(name), name).toBeLessThan(place('desk'))
    for (const name of ['frontLeft', 'frontRight', 'walkingInFront'] as const) expect(place(name), name).toBeGreaterThan(place('desk'))
    expect(place('desk')).toBeLessThan(place('shelf'))
    expect(place('frontRight')).toBeLessThan(place('shelf'))
  }
})

// A character on each tile in and around a piece. b: behind it, f: in front, m: between its two parts,
// x: blocked by the piece, -: beside it, where they do not overlap on the screen.
test.each<[string, [number, number], boolean, string[]]>([
  ['a piece two tiles long along x', [2, 1], false, ['bbb-', 'bxxf', '-fff']],
  ['a piece two tiles long along y', [1, 2], false, ['bb-', 'bxf', 'bxf', '-ff']],
  ['a tall piece', [1, 1], false, ['bb-', 'bxf', '-ff']],
  ['a seat', [1, 1], true, ['bb-', 'bmf', '-ff']],
  ['an arch with a post on each end tile', [1, 3], true, ['bb-', 'bxf', 'bmf', 'bxf', '-ff']],
])('depth around %s', (_, size, hasFront, map) => {
  const sprite: Sprite = { size, height: 50, draw() {} }
  const piece = { x: 4, y: 4, sprite }
  const back = { box: furnitureBox(piece) }
  const front = { box: furnitureBox(piece, true) }
  const parts = hasFront ? [front, back] : [back]
  map.forEach((row, j) =>
    [...row].forEach((expected, i) => {
      if (expected === 'x' || expected === '-') return
      const character = { box: characterBox({ x: 3 + i, y: 3 + j }) }
      const order = { b: [character, back, front], m: [back, character, front], f: [back, front, character] }[expected]!
      const drawn = order.filter((item) => item === character || parts.includes(item))
      expect(depthOrder([character, ...parts]), `${i}, ${j}`).toEqual(drawn)
      expect(depthOrder([...parts, character]), `${i}, ${j}`).toEqual(drawn)
    }),
  )
})

test('a character stays on the same screen pixel while the view follows it between tiles', () => {
  const large = roomOf(Array(20).fill('.'.repeat(20)))
  for (let step = 0; step <= 40; step++) {
    const walker = { x: 8 + step / 40, y: 9 }
    const view = viewOf(large, walker, 101, 61, 2)
    expect([view.x, view.y].every(Number.isInteger)).toBe(true)
    const corner = toPixels(walker)
    expect([view.x + corner.x, view.y + corner.y + 8]).toEqual([51, 31])
  }
})

test('walking past a corner, the character stays behind or in front while they overlap', () => {
  const sprite: Sprite = { size: [2, 2], height: 50, draw() {} }
  const piece = { box: furnitureBox({ x: 4, y: 4, sprite }) }
  // Along each side of the piece, from one tile before it to one tile after.
  for (const [along, isBehind] of [
    [(i: number) => ({ x: i, y: 3 }), true],
    [(i: number) => ({ x: 3, y: i }), true],
    [(i: number) => ({ x: i, y: 6 }), false],
    [(i: number) => ({ x: 6, y: i }), false],
  ] as const) {
    for (let i = 3.1; i < 6; i += 0.1) {
      const character = { box: characterBox(along(i)) }
      const expected = isBehind ? [character, piece] : [piece, character]
      // Where the side of the avatar is past the corner of the piece, the order is free.
      const { x, y } = character.box
      const gap = Math.max(x - y - 2, y - x - 2)
      if (gap * 16 > 12) continue
      expect(depthOrder([character, piece]), `${x}, ${y}`).toEqual(expected)
      expect(depthOrder([piece, character]), `${x}, ${y}`).toEqual(expected)
    }
  }
})

test('two characters on one tile keep their order, in whatever order they come', () => {
  const left = { box: characterBox({ x: 3.75, y: 4.25 }) }
  const right = { box: characterBox({ x: 4.25, y: 3.75 }) }
  expect(depthOrder([right, left])).toEqual([left, right])
  expect(depthOrder([left, right])).toEqual([left, right])
})
