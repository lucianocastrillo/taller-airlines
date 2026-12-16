import { armchair } from '../art/armchair.ts'
import { cabinDoor } from '../art/cabinDoor.ts'
import { cabinFloor } from '../art/cabinFloor.ts'
import { cabinWalls } from '../art/cabinWalls.ts'
import { cabinWindow } from '../art/cabinWindow.ts'
import { cockpitWindow } from '../art/cockpitWindow.ts'
import { counter } from '../art/counter.ts'
import { luggage } from '../art/luggage.ts'
import { seatRow } from '../art/seatRow.ts'
import { areaSign } from '../art/sign.ts'
import { trashBin } from '../art/trashBin.ts'
import { wallLamp } from '../art/wallLamp.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

// Example for the areas on board: copy this file to start a room.
export const sampleCabin: Room = {
  id: 'sample-cabin',
  floor: {
    tiles: [
      'x..xxxx.',
      'x.......',
      'x.......',
      '...x.x..',
      '...x.x..',
      '...x.x..',
      '........',
      'x.....xx',
    ],
    draw: cabinFloor(palette.floor.stone),
  },
  walls: {
    sprite: cabinWalls(8, 8, palette.wall.frost),
    alongX: [
      { at: 0, sprite: wallLamp.SW },
      { at: 1, sprite: cockpitWindow.SW },
      { at: 7, sprite: cabinWindow.SW },
    ],
    alongY: [
      { at: 0, sprite: cabinWindow.SE },
      { at: 1, sprite: cabinWindow.SE },
      { at: 2, sprite: cabinWindow.SE },
      { at: 4, sprite: areaSign('Galley', 'cup').SE },
      { at: 5, sprite: cabinDoor.SE },
    ],
  },
  furniture: [
    { x: 3, y: 0, sprite: counter.SW },
    { x: 0, y: 0, sprite: seatRow.SE },
    { x: 3, y: 3, sprite: seatRow.SE },
    { x: 5, y: 3, sprite: seatRow.NW },
    { x: 7, y: 7, sprite: armchair.NW },
  ],
  decor: [
    { x: 6, y: 0, sprite: trashBin.SW },
    { x: 0, y: 7, sprite: trashBin.SE },
    { x: 6, y: 7, sprite: luggage.NE },
  ],
  entry: { x: 2, y: 6 },
  doors: [{ x: 0, y: 5, to: 'gate', facing: 'SE' }],
  crew: { x: 4, y: 1, facing: 'SW', id: 'sample-cabin-crew' },
}
