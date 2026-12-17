import { hasFloor, type Placed, type Room, type Tile } from './room.ts'

// A tile is a diamond of 32 x 16 art pixels.
export const HALF_WIDTH = 16
export const HALF_HEIGHT = 8

// Where the back corner of tile 0, 0 is on the canvas, in art pixels, and how many CSS pixels an art pixel takes.
export type View = { x: number; y: number; scale: number }

// The back corner of a tile, in art pixels from the back corner of tile 0, 0.
export function toPixels({ x, y }: Tile) {
  return { x: Math.round((x - y) * HALF_WIDTH), y: Math.round((x + y) * HALF_HEIGHT) }
}

// Whole device pixels per art pixel, as close to 2 CSS pixels as the screen allows. Returns CSS pixels.
export function scaleFor(devicePixelRatio: number) {
  return Math.max(1, Math.round(2 * devicePixelRatio)) / devicePixelRatio
}

// The tile under a point in CSS pixels from the canvas corner, or null outside the floor.
export function tileAt(room: Room, view: View, pointX: number, pointY: number): Tile | null {
  // The center of the art pixel under the point, so the answer matches the tile that was drawn there.
  const across = (Math.floor(pointX / view.scale) + 0.5 - view.x) / HALF_WIDTH
  const down = (Math.floor(pointY / view.scale) + 0.5 - view.y) / HALF_HEIGHT
  const tile = { x: Math.floor((down + across) / 2), y: Math.floor((down - across) / 2) }
  return hasFloor(room, tile) ? tile : null
}

// How far a door and the sign over it rise above the floor: the top of the signs in src/art/sign.ts.
export const DOOR_HEIGHT = 63

// The tile of the door whose doorway, on the wall, is under a point in CSS pixels from the canvas corner.
export function doorAt(room: Room, view: View, pointX: number, pointY: number): Tile | null {
  const door = room.doors.find((door) => {
    const corner = toPixels(door)
    const across = (pointX / view.scale - view.x - corner.x) * (door.facing === 'SW' ? 1 : -1)
    const up = corner.y + across / 2 - (pointY / view.scale - view.y)
    return across >= 0 && across < HALF_WIDTH && up >= 0 && up < DOOR_HEIGHT
  })
  return door ? { x: door.x, y: door.y } : null
}

// Space around the floor for the thickness of the walls and of the floor itself.
const EDGE = 8

// Width and height are the canvas size, in art pixels.
export function viewOf(room: Room, focus: Tile, width: number, height: number, scale: number): View {
  const tiles = room.floor.tiles.flatMap((row, y) => [...row].flatMap((_, x) => (hasFloor(room, { x, y }) ? [toPixels({ x, y })] : [])))
  const xs = tiles.map((tile) => tile.x)
  const ys = tiles.map((tile) => tile.y)
  const center = toPixels({ x: focus.x + 0.5, y: focus.y + 0.5 })
  return {
    x: place(Math.min(...xs) - HALF_WIDTH - EDGE, Math.max(...xs) + HALF_WIDTH + EDGE, center.x, width),
    y: place(Math.min(...ys, -room.walls.sprite.height) - EDGE, Math.max(...ys) + 2 * HALF_HEIGHT + EDGE, center.y, height),
    scale,
  }
}

// Centers the room when it fits. Otherwise centers the focus, without showing past the room's edges.
function place(start: number, end: number, focus: number, space: number) {
  if (end - start <= space) return Math.round((space - start - end) / 2)
  return Math.min(0 - start, Math.max(space - end, Math.round(space / 2) - focus))
}

// The front part of a piece covers whoever stands on its tiles; the rest of the piece is behind them.
type Box = { x: number; y: number; width: number; depth: number; front?: boolean }

export function furnitureBox({ x, y, sprite }: Placed, front = false): Box {
  return { x, y, width: sprite.size[0], depth: sprite.size[1], front }
}

// A character is a point: it is either on the tiles of a piece or outside them, never half way.
export function characterBox({ x, y }: Tile): Box {
  return { x: x + 0.5, y: y + 0.5, width: 0, depth: 0 }
}

function isBehind(a: Box, b: Box) {
  if (a.width === 0 && b.width === 0) {
    // Only characters close enough across the screen to overlap: an order between others can contradict the furniture.
    const apart = a.x + a.y - b.x - b.y
    // Side by side on the same tile they still need one order, or someone walking by could change it.
    return Math.abs(a.x - a.y - b.x + b.y) < 2 && (apart < 0 || (apart === 0 && a.x < b.x))
  }
  const before = a.x + a.width <= b.x || a.y + a.depth <= b.y
  const after = b.x + b.width <= a.x || b.y + b.depth <= a.y
  // On the same tiles: the back part, then the character, then the front part.
  if (!before && !after) return layer(a) < layer(b)
  if (!before || !after) return before
  // Both at once means side by side on the screen, where the order only matters for someone walking past a
  // corner: less than a tile away they still overlap, and whoever has the larger gap on their side wins.
  const gapBefore = Math.max(b.x - a.x - a.width, b.y - a.y - a.depth)
  const gapAfter = Math.max(a.x - b.x - b.width, a.y - b.y - b.depth)
  return gapBefore + gapAfter < 1 && gapBefore > gapAfter
}

function layer(box: Box) {
  if (box.width === 0) return 1
  return box.front ? 2 : 0
}

// Farthest first. Sorting by one number fails for pieces longer than a tile, so each waits for all those behind it.
export function depthOrder<T extends { box: Box }>(items: T[]): T[] {
  const ordered: T[] = []
  const visited = new Set<T>()
  function visit(item: T) {
    if (visited.has(item)) return
    visited.add(item)
    for (const other of items) if (isBehind(other.box, item.box)) visit(other)
    ordered.push(item)
  }
  items.forEach(visit)
  return ordered
}
