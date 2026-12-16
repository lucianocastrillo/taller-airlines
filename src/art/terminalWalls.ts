import { thickWalls } from '../engine/walls.ts'
import { palette, type Ramp } from '../ui/palette.ts'

const { oak } = palette.wood
const { cream } = palette.wall

// Walls of the airport, with these lengths in tiles along x and y: boards below, paint in the given color above.
export function terminalWalls(tilesX: number, tilesY: number, paint: Ramp) {
  return thickWalls(tilesX, tilesY, [[5, oak], [13, cream], [3, oak], [47, paint]], (line, length) => {
    for (let i = 7; i < length; i += 8) line(i, 5, 1, 13, cream, 'shadow')
    for (let i = 8; i < length; i += 8) line(i, 5, 1, 13, cream, 'highlight')
    line(0, 4, length, 1, oak, 'highlight')
    line(0, 17, length, 1, cream, 'shadow')
    line(0, 18, length, 1, oak, 'shadow')
    line(0, 20, length, 1, oak, 'highlight')
    line(0, 65, length, 1, paint, 'shadow')
    line(0, 66, length, 1, paint, 'highlight')
  })
}
