import { airlineSign } from '../art/airlineSign.ts'
import { armchair } from '../art/armchair.ts'
import { backWalls } from '../art/backWalls.ts'
import { baggageBelt } from '../art/baggageBelt.ts'
import { bench } from '../art/bench.ts'
import { desk } from '../art/desk.ts'
import { doorway } from '../art/doorway.ts'
import { plant } from '../art/plant.ts'
import { rug } from '../art/rug.ts'
import { runwayWindow } from '../art/runwayWindow.ts'
import { scannerArch } from '../art/scannerArch.ts'
import { vendingMachine } from '../art/vendingMachine.ts'
import type { Room } from '../engine/room.ts'
import { box, top } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { sand, birch } = palette.floor

// Example for the areas: copy this file to start a room.
export const sample: Room = {
  id: 'sample',
  floor: {
    tiles: [
      'x..xxxxx.x',
      '..........',
      '..........',
      'x.........',
      'x.........',
      '...xxx....',
      '........x.',
      '..........',
      'x.x.....x.',
      '..x.......',
    ],
    draw(context, x, y) {
      const tone = (x + y) % 2 ? sand.base : sand.highlight
      box(context, 0, 0, -6, 16, 16, 6, birch)
      top(context, 0, 0, 0, 16, 16, sand.shadow)
      top(context, 0, 0, 0, 15, 15, tone)
      if ((x * 5 + y * 3) % 7 === 0) top(context, 4, 9, 0, 3, 1, (x + y) % 2 ? sand.highlight : sand.base)
    },
  },
  walls: {
    sprite: backWalls(10, 10, palette.wall.sage),
    alongX: [{ at: 3, sprite: runwayWindow }],
    alongY: [
      { at: 1, sprite: airlineSign },
      { at: 6, sprite: doorway },
    ],
  },
  furniture: [
    { x: 3, y: 5, sprite: desk },
    { x: 0, y: 3, sprite: bench },
    { x: 8, y: 6, sprite: scannerArch },
    { x: 2, y: 8, sprite: armchair },
    { x: 2, y: 9, sprite: armchair },
    { x: 9, y: 0, sprite: vendingMachine },
  ],
  decor: [
    { x: 3, y: 0, sprite: baggageBelt },
    { x: 0, y: 0, sprite: plant },
    { x: 0, y: 8, sprite: plant },
    { x: 3, y: 8, sprite: rug },
  ],
  entry: { x: 9, y: 7 },
  doors: [{ x: 0, y: 6, to: 'security', facing: 'SE' }],
  crew: { x: 4, y: 4, facing: 'SW', id: 'sample-crew' },
}
