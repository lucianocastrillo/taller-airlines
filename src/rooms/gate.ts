import { boardingDoor } from '../art/boardingDoor.ts'
import { desk } from '../art/desk.ts'
import { gateScreen } from '../art/gateScreen.ts'
import { gateWindow } from '../art/gateWindow.ts'
import { luggage } from '../art/luggage.ts'
import { plant } from '../art/plant.ts'
import { rug } from '../art/rug.ts'
import { seatRow } from '../art/seatRow.ts'
import { areaSign, directionSign } from '../art/sign.ts'
import { terminalDoor } from '../art/terminalDoor.ts'
import { terminalFloor } from '../art/terminalFloor.ts'
import { terminalWalls } from '../art/terminalWalls.ts'
import { wallLamp } from '../art/wallLamp.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

export const gate: Room = {
  id: 'gate',
  floor: {
    tiles: [
      '..........x',
      '.......xx..',
      '...........',
      '.xxx.......',
      '...........',
      '........x..',
      '........x..',
      '.xxxx...x..',
      '.xxx.......',
      '...........',
      'x..........',
    ],
    draw: terminalFloor(palette.floor.birch),
  },
  walls: {
    sprite: terminalWalls(11, 11, palette.wall.cream),
    alongX: [
      { at: 0, sprite: gateWindow.SW },
      { at: 5, sprite: directionSign('Galley', 'cup', 'down').SW },
      { at: 9, sprite: boardingDoor.SW },
      { at: 10, sprite: wallLamp.SW },
    ],
    alongY: [
      { at: 0, sprite: areaSign('Gate', 'plane').SE },
      { at: 0, sprite: gateScreen.SE },
      { at: 4, sprite: wallLamp.SE },
      { at: 5, sprite: directionSign('Security', 'shield', 'down').SE },
      { at: 5, sprite: terminalDoor.SE },
    ],
  },
  furniture: [
    { x: 7, y: 1, sprite: desk.SW },
    { x: 1, y: 3, sprite: seatRow.SW },
    { x: 1, y: 7, sprite: seatRow.NE },
    { x: 1, y: 8, sprite: seatRow.SW },
    { x: 8, y: 5, sprite: seatRow.NW },
  ],
  decor: [
    { x: 10, y: 0, sprite: plant },
    { x: 4, y: 7, sprite: luggage.SW },
    { x: 0, y: 10, sprite: plant },
    { x: 5, y: 7, sprite: rug },
  ],
  entry: { x: 5, y: 4 },
  doors: [
    { x: 0, y: 5, to: 'security', facing: 'SE' },
    { x: 9, y: 0, to: 'galley', facing: 'SW' },
  ],
  crew: { x: 6, y: 2, facing: 'SW', id: 'gate-crew' },
}
