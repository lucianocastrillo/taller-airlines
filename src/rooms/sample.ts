import { airlineSign } from '../art/airlineSign.ts'
import { armchair } from '../art/armchair.ts'
import { baggageBelt } from '../art/baggageBelt.ts'
import { barrier } from '../art/barrier.ts'
import { bench } from '../art/bench.ts'
import { counter } from '../art/counter.ts'
import { desk } from '../art/desk.ts'
import { luggage } from '../art/luggage.ts'
import { plant } from '../art/plant.ts'
import { rug } from '../art/rug.ts'
import { scannerArch } from '../art/scannerArch.ts'
import { seatRow } from '../art/seatRow.ts'
import { areaSign, directionSign } from '../art/sign.ts'
import { terminalDoor } from '../art/terminalDoor.ts'
import { terminalFloor } from '../art/terminalFloor.ts'
import { terminalWalls } from '../art/terminalWalls.ts'
import { terminalWindow } from '../art/terminalWindow.ts'
import { trashBin } from '../art/trashBin.ts'
import { vendingMachine } from '../art/vendingMachine.ts'
import { wallLamp } from '../art/wallLamp.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

// Example for the areas in the terminal: copy this file to start a room.
export const sample: Room = {
  id: 'sample',
  floor: {
    tiles: [
      'xxx.xxxxxx',
      '..........',
      'x....xx...',
      'x......x..',
      'x.........',
      'x..xxx....',
      '........x.',
      '..........',
      '.x...xx.x.',
      'xx....x...',
    ],
    draw: terminalFloor(palette.floor.sand),
  },
  walls: {
    sprite: terminalWalls(10, 10, palette.wall.sage),
    alongX: [
      { at: 0, sprite: areaSign('Check-in', 'ticket').SW },
      { at: 5, sprite: terminalWindow.SW },
    ],
    alongY: [
      { at: 0, sprite: airlineSign.SE },
      { at: 5, sprite: directionSign('Gate', 'plane', 'down').SE },
      { at: 6, sprite: terminalDoor.SE },
      { at: 9, sprite: wallLamp.SE },
    ],
  },
  furniture: [
    { x: 3, y: 5, sprite: counter.SW },
    { x: 0, y: 2, sprite: seatRow.SE },
    { x: 1, y: 0, sprite: bench.SW },
    { x: 5, y: 2, sprite: barrier.SW },
    { x: 8, y: 6, sprite: scannerArch },
    { x: 1, y: 8, sprite: armchair.SE },
    { x: 1, y: 9, sprite: armchair.SE },
    { x: 5, y: 8, sprite: armchair.SE },
    { x: 6, y: 8, sprite: desk.NW },
    { x: 9, y: 0, sprite: vendingMachine },
  ],
  decor: [
    { x: 4, y: 0, sprite: baggageBelt },
    { x: 0, y: 0, sprite: plant },
    { x: 0, y: 5, sprite: trashBin.SE },
    { x: 7, y: 3, sprite: luggage.SW },
    { x: 0, y: 9, sprite: plant },
    { x: 2, y: 8, sprite: rug },
  ],
  entry: { x: 9, y: 7 },
  doors: [{ x: 0, y: 6, to: 'security', facing: 'SE' }],
  crew: { x: 4, y: 4, facing: 'SW', id: 'sample-crew' },
}
