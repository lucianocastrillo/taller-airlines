import { terminalDoor } from '../art/terminalDoor.ts'
import { terminalFloor } from '../art/terminalFloor.ts'
import { terminalWalls } from '../art/terminalWalls.ts'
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
    draw: terminalFloor(palette.floor.sand),
  },
  walls: {
    sprite: terminalWalls(8, 8, palette.wall.sage),
    alongX: [{ at: 5, sprite: terminalDoor.SW }],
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
