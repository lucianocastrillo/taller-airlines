import { baggageBelt } from '../art/baggageBelt.ts'
import { cabinDoor } from '../art/cabinDoor.ts'
import { cabinFloor } from '../art/cabinFloor.ts'
import { cabinWalls } from '../art/cabinWalls.ts'
import { cabinWindow } from '../art/cabinWindow.ts'
import { cargoBeacon } from '../art/cargoBeacon.ts'
import { cargoCrate } from '../art/cargoCrate.ts'
import { cargoCrateStack } from '../art/cargoCrateStack.ts'
import { cargoLaptopBox } from '../art/cargoLaptopBox.ts'
import { cargoNetLocker } from '../art/cargoNetLocker.ts'
import { cargoPallet } from '../art/cargoPallet.ts'
import { luggage } from '../art/luggage.ts'
import { poster } from '../art/poster.ts'
import { areaSign, directionSign } from '../art/sign.ts'
import { getCurrentTalent } from '../data/talents.ts'
import type { Room } from '../engine/room.ts'
import { palette } from '../ui/palette.ts'

export const cargo: Room = {
  id: 'cargo',
  floor: {
    tiles: [
      'xxxxxx.xx',
      'x......xx',
      '.........',
      '.....x...',
      '.........',
      '........x',
      '.x......x',
      'xx.......',
      'x......x.',
    ],
    draw: cabinFloor(palette.floor.stone),
  },
  walls: {
    sprite: cabinWalls(9, 9, palette.wall.terracotta),
    alongX: [
      { at: 1, sprite: areaSign('Cargo', 'crate').SW },
      { at: 6, sprite: cargoBeacon },
      { at: 7, sprite: cabinWindow.SW },
      { at: 8, sprite: cabinWindow.SW },
    ],
    alongY: [
      { at: 1, sprite: cargoNetLocker },
      // Without text, as in the galley: the label of the door already has the name.
      { at: 4, sprite: directionSign('', 'cup', 'down').SE },
      { at: 4, sprite: cabinDoor.SE },
      { at: 6, sprite: poster.SE },
      { at: 8, sprite: cabinWindow.SE },
    ],
  },
  furniture: [
    { x: 1, y: 0, sprite: baggageBelt },
    { x: 7, y: 0, sprite: cargoPallet },
    {
      x: 5,
      y: 3,
      // The room reads it on every frame, so a change of status shows at once.
      get sprite() {
        return cargoLaptopBox[getCurrentTalent().laptop.status]
      },
    },
    { x: 0, y: 0, sprite: cargoCrateStack },
    { x: 0, y: 1, sprite: cargoCrate },
    { x: 8, y: 5, sprite: cargoCrateStack },
    { x: 8, y: 6, sprite: cargoCrate },
    { x: 1, y: 6, sprite: cargoCrate },
  ],
  decor: [
    { x: 0, y: 7, sprite: luggage.SE },
    { x: 1, y: 7, sprite: luggage.SW },
    { x: 0, y: 8, sprite: luggage.SE },
    { x: 7, y: 8, sprite: luggage.NW },
  ],
  // From here a narrow screen shows the crew member, the laptop box and the door.
  entry: { x: 4, y: 5 },
  doors: [
    { x: 0, y: 4, to: 'galley', facing: 'SE' },
  ],
  crew: { x: 3, y: 3, facing: 'SW', id: 'cargo-crew' },
}
