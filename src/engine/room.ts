import type { Sprite } from './sprite.ts'

export type AreaId = 'check-in' | 'security' | 'gate' | 'cargo' | 'galley' | 'cockpit'

// Tile x grows toward the bottom right of the screen (se), y toward the bottom left (sw).
export type Tile = { x: number; y: number }
export type Facing = 'NE' | 'NW' | 'SE' | 'SW'

// The sprite occupies its size in tiles, starting at this tile and growing in x and y.
export type Placed = Tile & { sprite: Sprite }

// A window, a decoration or a sign, starting at this tile along its wall.
export type Hung = { at: number; sprite: Sprite }

export type Room = {
  id: string
  floor: {
    // One string per y, one character per x: '.' walkable, 'x' blocked, ' ' no floor.
    // This is the only source of what is blocked: mark the tiles under furniture too.
    tiles: string[]
    // Draws one tile, with its back corner at 0, 0. It can go 8 pixels below the floor, as a slab.
    draw: (context: CanvasRenderingContext2D, x: number, y: number) => void
  }
  // One sprite for the two thick back walls, which meet at the back corner of tile 0, 0. The one along x
  // goes to the right of the screen and the one along y to the left. Each has its own hung pieces.
  walls: { sprite: Sprite; alongX: Hung[]; alongY: Hung[] }
  furniture: Placed[]
  decor: Placed[]
  entry: Tile
  // On a back wall, facing into the room: SE on the wall along y, SW on the one along x.
  // The room it leads to has a door back to this one.
  doors: (Tile & { to: AreaId; facing: 'SE' | 'SW' })[]
  crew: Tile & { facing: Facing; id: string }
}

// The position can be between two tiles, while walking.
export type Character = Tile & {
  // Set it when the art already has a shadow at its feet, so the engine does not add another.
  ownShadow?: boolean
  // The context starts at the center of the tile, where the feet go, on a whole art pixel.
  draw: (context: CanvasRenderingContext2D, time: number) => void
}

export function hasFloor(room: Room, { x, y }: Tile) {
  return (room.floor.tiles[y]?.[x] ?? ' ') !== ' '
}
