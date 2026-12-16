import { cabinDoor } from '../art/cabinDoor.ts'
import { cabinFloor } from '../art/cabinFloor.ts'
import { cabinWalls } from '../art/cabinWalls.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

// Placeholder: furnish it here, keeping its id and its doors.
export const cockpit: Room = {
  id: 'cockpit',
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
    draw: cabinFloor(palette.floor.stone),
  },
  walls: {
    sprite: cabinWalls(8, 8, palette.wall.sage),
    alongX: [],
    alongY: [{ at: 4, sprite: cabinDoor.SE }],
  },
  furniture: [],
  decor: [],
  entry: { x: 4, y: 6 },
  doors: [
    { x: 0, y: 4, to: 'galley', facing: 'SE' },
  ],
  crew: { x: 3, y: 3, facing: 'SW', id: 'cockpit-crew' },
}
