import { backWalls } from '../art/backWalls.ts'
import { doorway } from '../art/doorway.ts'
import { tiledFloor } from '../art/tiledFloor.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

// Placeholder: furnish it here, keeping its id and its doors.
export const cargo: Room = {
  id: 'cargo',
  floor: {
    tiles: [
      '........',
      '........',
      '........',
      '........',
      '........',
      '........',
      '........',
      '........',
    ],
    draw: tiledFloor(palette.floor.stone),
  },
  walls: {
    sprite: backWalls(8, 8, palette.wall.terracotta),
    alongX: [],
    alongY: [{ at: 4, sprite: doorway }],
  },
  furniture: [],
  decor: [],
  entry: { x: 4, y: 6 },
  doors: [
    { x: 0, y: 4, to: 'galley', facing: 'SE' },
  ],
  crew: { x: 3, y: 3, facing: 'SW', id: 'cargo-crew' },
}
