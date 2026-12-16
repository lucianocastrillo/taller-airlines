import { baggageBelt } from '../art/baggageBelt.ts'
import { barrier } from '../art/barrier.ts'
import { bench } from '../art/bench.ts'
import { checkInCounter } from '../art/checkInCounter.ts'
import { departuresBoard } from '../art/departuresBoard.ts'
import { luggage } from '../art/luggage.ts'
import { plant } from '../art/plant.ts'
import { poster } from '../art/poster.ts'
import { queueLane } from '../art/queueLane.ts'
import { areaSign, directionSign } from '../art/sign.ts'
import { terminalDoor } from '../art/terminalDoor.ts'
import { terminalFloor } from '../art/terminalFloor.ts'
import { terminalWalls } from '../art/terminalWalls.ts'
import { terminalWindow } from '../art/terminalWindow.ts'
import { trashBin } from '../art/trashBin.ts'
import { wallLamp } from '../art/wallLamp.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

export const checkIn: Room = {
  id: 'check-in',
  floor: {
    tiles: [
      '...........x',
      'x...........',
      '......xxxxx.',
      '............',
      'xxxxx.......',
      '............',
      '.xxxx....x..',
      '.........x..',
      '.xxxx....x..',
      '............',
      '............',
      'x..........x',
    ],
    draw: terminalFloor(palette.floor.sand),
  },
  walls: {
    sprite: terminalWalls(12, 12, palette.wall.sage),
    alongX: [
      { at: 0, sprite: departuresBoard.SW },
      { at: 4, sprite: wallLamp.SW },
      { at: 5, sprite: terminalDoor.SW },
      { at: 6, sprite: directionSign('Security', 'shield', 'left').SW },
    ],
    alongY: [
      { at: 0, sprite: areaSign('Check-in', 'ticket').SE },
      { at: 5, sprite: terminalWindow.SE },
      { at: 10, sprite: poster.SE },
    ],
  },
  furniture: [
    { x: 6, y: 2, sprite: baggageBelt },
    { x: 0, y: 4, sprite: checkInCounter.SW },
    { x: 1, y: 6, sprite: barrier.SW },
    { x: 3, y: 6, sprite: barrier.SW },
    { x: 1, y: 8, sprite: barrier.SW },
    { x: 3, y: 8, sprite: barrier.SW },
    { x: 9, y: 6, sprite: bench.NW },
  ],
  decor: [
    { x: 1, y: 7, sprite: queueLane },
    { x: 9, y: 8, sprite: luggage.NW },
    { x: 0, y: 1, sprite: plant },
    { x: 11, y: 0, sprite: plant },
    { x: 0, y: 11, sprite: trashBin.SE },
    { x: 11, y: 11, sprite: plant },
  ],
  // From here a narrow screen shows the counter, the belt, the board and the door.
  entry: { x: 6, y: 5 },
  doors: [
    { x: 5, y: 0, to: 'security', facing: 'SW' },
  ],
  crew: { x: 4, y: 3, facing: 'SW', id: 'check-in-crew' },
}
