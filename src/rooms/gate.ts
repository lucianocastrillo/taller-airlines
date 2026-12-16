import { terminalDoor } from '../art/terminalDoor.ts'
import { terminalFloor } from '../art/terminalFloor.ts'
import { terminalWalls } from '../art/terminalWalls.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

// Placeholder: furnish it here, keeping its id and its doors.
export const gate: Room = {
  id: 'gate',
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
    draw: terminalFloor(palette.floor.birch),
  },
  walls: {
    sprite: terminalWalls(8, 8, palette.wall.cream),
    alongX: [{ at: 5, sprite: terminalDoor.SW }],
    alongY: [{ at: 4, sprite: terminalDoor.SE }],
  },
  furniture: [],
  decor: [],
  entry: { x: 4, y: 6 },
  doors: [
    { x: 0, y: 4, to: 'security', facing: 'SE' },
    { x: 5, y: 0, to: 'galley', facing: 'SW' },
  ],
  crew: { x: 3, y: 3, facing: 'SW', id: 'gate-crew' },
}
