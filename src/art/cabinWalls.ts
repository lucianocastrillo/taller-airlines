import { thickWalls } from '../engine/walls.ts'
import { palette, type Ramp } from '../ui/palette.ts'

const { steel, iron } = palette.metal

// Walls of the plane, with these lengths in tiles along x and y: riveted metal below, panels in the given
// color above, and a strip of light under the top.
export function cabinWalls(tilesX: number, tilesY: number, panels: Ramp) {
  return thickWalls(tilesX, tilesY, [[4, iron], [14, steel], [2, iron], [44, panels], [4, steel]], (line, length) => {
    for (let i = 0; i < length; i += 32) {
      line(i + 31, 4, 1, 14, steel, 'shadow')
      line(i, 4, 1, 14, steel, 'highlight')
      line(i + 31, 20, 1, 44, panels, 'shadow')
      line(i, 20, 1, 44, panels, 'highlight')
      for (const rivet of [3, 11, 19, 27]) {
        line(i + rivet, 14, 1, 1, steel, 'highlight')
        line(i + rivet + 1, 13, 1, 1, steel, 'shadow')
      }
    }
    line(0, 3, length, 1, iron, 'highlight')
    line(0, 17, length, 1, steel, 'highlight')
    line(0, 19, length, 1, iron, 'highlight')
    line(0, 60, length, 1, panels, 'shadow')
    line(0, 61, length, 3, palette.upholstery.teal, 'highlight')
    line(0, 67, length, 1, steel, 'highlight')
  })
}
