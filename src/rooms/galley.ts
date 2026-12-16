import { cabinDoor } from '../art/cabinDoor.ts'
import { cabinFloor } from '../art/cabinFloor.ts'
import { cabinWalls } from '../art/cabinWalls.ts'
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
    draw: cabinFloor(palette.floor.sand),
  },
  walls: {
    sprite: cabinWalls(8, 8, palette.wall.azure),
    alongX: [{ at: 1, sprite: cabinDoor.SW }, { at: 6, sprite: cabinDoor.SW }],
    alongY: [{ at: 4, sprite: cabinDoor.SE }],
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
