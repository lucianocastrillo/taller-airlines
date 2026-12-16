import { backWalls } from '../art/backWalls.ts'
import { doorwayAlongX } from '../art/doorway.ts'
import { tiledFloor } from '../art/tiledFloor.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

// Placeholder: furnish it here, keeping its id and its doors.
export const checkIn: Room = {
  id: 'check-in',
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
    draw: tiledFloor(palette.floor.sand),
  },
  walls: {
    sprite: backWalls(8, 8, palette.wall.sage),
    alongX: [{ at: 5, sprite: doorwayAlongX }],
    alongY: [],
  },
  furniture: [],
  decor: [],
  entry: { x: 4, y: 6 },
  doors: [
    { x: 5, y: 0, to: 'security', facing: 'SW' },
  ],
  crew: { x: 3, y: 3, facing: 'SW', id: 'check-in-crew' },
}
