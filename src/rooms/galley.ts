import { backWalls } from '../art/backWalls.ts'
import { doorway, doorwayAlongX } from '../art/doorway.ts'
import { tiledFloor } from '../art/tiledFloor.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

// Placeholder: furnish it here, keeping its id and its doors.
export const galley: Room = {
  id: 'galley',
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
    sprite: backWalls(8, 8, palette.wall.azure),
    alongX: [{ at: 1, sprite: doorwayAlongX }, { at: 6, sprite: doorwayAlongX }],
    alongY: [{ at: 4, sprite: doorway }],
  },
  furniture: [],
  decor: [],
  entry: { x: 4, y: 6 },
  doors: [
    { x: 0, y: 4, to: 'gate', facing: 'SE' },
    { x: 1, y: 0, to: 'cargo', facing: 'SW' },
    { x: 6, y: 0, to: 'cockpit', facing: 'SW' },
  ],
  crew: { x: 3, y: 3, facing: 'SW', id: 'galley-crew' },
}
