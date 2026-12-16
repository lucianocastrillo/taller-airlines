import { cabinDoor } from '../art/cabinDoor.ts'
import { cabinFloor } from '../art/cabinFloor.ts'
import { cabinWalls } from '../art/cabinWalls.ts'
import { cabinWindow } from '../art/cabinWindow.ts'
import { galleyCareCabinet } from '../art/galleyCareCabinet.ts'
import { galleyCart } from '../art/galleyCart.ts'
import { galleyCoffeeMaker } from '../art/galleyCoffeeMaker.ts'
import { galleyCounter } from '../art/galleyCounter.ts'
import { poster } from '../art/poster.ts'
import { seatRow } from '../art/seatRow.ts'
import { areaSign, directionSign } from '../art/sign.ts'
import { trashBin } from '../art/trashBin.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

export const galley: Room = {
  id: 'galley',
  floor: {
    tiles: [
      '..xxxx.xxx',
      '..........',
      '..........',
      '...xxx....',
      '........x.',
      '..x.......',
      '..x....x..',
      '..x.......',
      '..........',
    ],
    draw: cabinFloor(palette.floor.sand),
  },
  walls: {
    sprite: cabinWalls(10, 9, palette.wall.azure),
    // The direction signs have no text: with it, three of them would leave no wall for the windows.
    // The label of each door already has the name.
    alongX: [
      { at: 0, sprite: directionSign('', 'crate', 'down').SW },
      { at: 1, sprite: cabinDoor.SW },
      { at: 3, sprite: cabinWindow.SW },
      { at: 4, sprite: cabinWindow.SW },
      { at: 5, sprite: directionSign('', 'wheel', 'down').SW },
      { at: 6, sprite: cabinDoor.SW },
      { at: 7, sprite: cabinWindow.SW },
      { at: 8, sprite: poster.SW },
    ],
    alongY: [
      { at: 0, sprite: cabinWindow.SE },
      { at: 1, sprite: cabinWindow.SE },
      { at: 2, sprite: directionSign('', 'plane', 'left').SE },
      { at: 4, sprite: cabinDoor.SE },
      { at: 5, sprite: areaSign('Galley', 'cup').SE },
      { at: 6, sprite: galleyCareCabinet.SE },
    ],
  },
  furniture: [
    { x: 2, y: 0, sprite: galleyCoffeeMaker },
    { x: 7, y: 0, sprite: seatRow.SW },
    { x: 3, y: 3, sprite: galleyCounter },
    { x: 8, y: 4, sprite: galleyCart.SW },
    { x: 7, y: 6, sprite: galleyCart.SE },
    { x: 2, y: 5, sprite: seatRow.SE },
  ],
  decor: [{ x: 5, y: 0, sprite: trashBin.SW }],
  // From here a narrow screen shows the crew member, the counter and the seats.
  entry: { x: 5, y: 6 },
  doors: [
    { x: 0, y: 4, to: 'gate', facing: 'SE' },
    { x: 1, y: 0, to: 'cargo', facing: 'SW' },
    { x: 6, y: 0, to: 'cockpit', facing: 'SW' },
  ],
  crew: { x: 2, y: 3, facing: 'SW', id: 'galley-crew' },
}
