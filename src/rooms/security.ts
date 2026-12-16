import { barrier } from '../art/barrier.ts'
import { bench } from '../art/bench.ts'
import { desk } from '../art/desk.ts'
import { inspectionBelt } from '../art/inspectionBelt.ts'
import { luggage } from '../art/luggage.ts'
import { plant } from '../art/plant.ts'
import { seatRow } from '../art/seatRow.ts'
import { securityArch } from '../art/securityArch.ts'
import { securityNotice } from '../art/securityNotice.ts'
import { areaSign, directionSign } from '../art/sign.ts'
import { terminalDoor } from '../art/terminalDoor.ts'
import { terminalFloor } from '../art/terminalFloor.ts'
import { terminalWalls } from '../art/terminalWalls.ts'
import { terminalWindow } from '../art/terminalWindow.ts'
import { trashBin } from '../art/trashBin.ts'
import { wallLamp } from '../art/wallLamp.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

// The barriers, the belt and the arch make a line across the room, so the short way to the gate is through the
// arch. Keep barriers off the two tiles beside its way in: there they are drawn in the wrong order with who walks in.
export const security: Room = {
  id: 'security',
  floor: {
    tiles: [
      'x......xxx',
      '..........',
      'xxxxxxxxx.',
      '...x......',
      '..........',
      '...x......',
      'x..x......',
      'x..x....xx',
      'x.........',
      'x.........',
      '..........',
      'x........x',
    ],
    draw: terminalFloor(palette.floor.stone),
  },
  walls: {
    sprite: terminalWalls(10, 12, palette.wall.azure),
    alongX: [
      { at: 0, sprite: terminalWindow.SW },
      { at: 5, sprite: terminalDoor.SW },
      { at: 6, sprite: directionSign('Gate', 'plane', 'left').SW },
    ],
    alongY: [
      { at: 4, sprite: terminalDoor.SE },
      { at: 0, sprite: areaSign('Security', 'shield').SE },
      { at: 5, sprite: wallLamp.SE },
      { at: 6, sprite: directionSign('Check-in', 'ticket', 'right').SE },
      { at: 9, sprite: securityNotice.SE },
    ],
  },
  furniture: [
    { x: 3, y: 2, sprite: inspectionBelt },
    { x: 3, y: 3, sprite: securityArch },
    { x: 0, y: 2, sprite: barrier.SW },
    { x: 3, y: 6, sprite: barrier.SE },
    { x: 7, y: 0, sprite: desk.SW },
    { x: 0, y: 6, sprite: seatRow.SE },
    { x: 8, y: 7, sprite: bench.SW },
  ],
  decor: [
    { x: 0, y: 0, sprite: plant },
    { x: 9, y: 0, sprite: plant },
    { x: 0, y: 11, sprite: plant },
    { x: 9, y: 11, sprite: plant },
    { x: 2, y: 2, sprite: trashBin.SW },
    { x: 0, y: 9, sprite: luggage.SE },
  ],
  entry: { x: 1, y: 5 },
  doors: [
    { x: 0, y: 4, to: 'check-in', facing: 'SE' },
    { x: 5, y: 0, to: 'gate', facing: 'SW' },
  ],
  crew: { x: 6, y: 6, facing: 'SW', id: 'security-crew' },
}
