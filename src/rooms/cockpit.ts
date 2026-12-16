import { cabinDoor } from '../art/cabinDoor.ts'
import { cabinFloor } from '../art/cabinFloor.ts'
import { cabinWalls } from '../art/cabinWalls.ts'
import { cockpitCountdown } from '../art/cockpitCountdown.ts'
import { cockpitPanel } from '../art/cockpitPanel.ts'
import { cockpitSeat } from '../art/cockpitSeat.ts'
import { cockpitThrottles } from '../art/cockpitThrottles.ts'
import { cockpitWindow } from '../art/cockpitWindow.ts'
import { luggage } from '../art/luggage.ts'
import { poster } from '../art/poster.ts'
import { seatRow } from '../art/seatRow.ts'
import { areaSign, directionSign } from '../art/sign.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

export const cockpit: Room = {
  id: 'cockpit',
  floor: {
    tiles: [
      'xxxxxx.....',
      '..xx.......',
      '.xxxx......',
      '...........',
      '...........',
      '..........x',
      '...........',
      '..xxx.xxx..',
      '...........',
      '...........',
    ],
    draw: cabinFloor(palette.floor.stone),
  },
  walls: {
    sprite: cabinWalls(11, 10, palette.wall.sage),
    alongX: [
      { at: 0, sprite: cockpitWindow.SW },
      { at: 6, sprite: cockpitCountdown },
    ],
    alongY: [
      { at: 0, sprite: poster.SE },
      { at: 2, sprite: directionSign('', 'cup', 'left').SE },
      { at: 4, sprite: cabinDoor.SE },
      { at: 5, sprite: areaSign('Cockpit', 'wheel').SE },
    ],
  },
  furniture: [
    { x: 0, y: 0, sprite: cockpitPanel },
    { x: 2, y: 1, sprite: cockpitThrottles },
    { x: 1, y: 2, sprite: cockpitSeat.NE },
    { x: 4, y: 2, sprite: cockpitSeat.NE },
    { x: 2, y: 7, sprite: seatRow.NE },
    { x: 6, y: 7, sprite: seatRow.NE },
  ],
  decor: [{ x: 10, y: 5, sprite: luggage.NW }],
  // From here a narrow screen shows the crew member and the countdown.
  entry: { x: 8, y: 1 },
  doors: [{ x: 0, y: 4, to: 'galley', facing: 'SE' }],
  crew: { x: 6, y: 3, facing: 'SW', id: 'cockpit-crew' },
}
