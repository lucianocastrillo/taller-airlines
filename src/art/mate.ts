import { pixels } from '../engine/sprite.ts'
import { outline, palette } from '../ui/palette.ts'

const { steel } = palette.metal
const { walnut } = palette.wood
const { moss } = palette.upholstery

// A gourd with a metal rim, full of yerba, and the metal straw leaning out of it.
const mate = [
  '..........ooo.',
  '.........oTTSo',
  '.........oTsoo',
  '........oTso..',
  '........oTso..',
  '..ooooooTsoo..',
  '.oTgGgGgTsgTo.',
  'oTGgGggTsgdgso',
  'oTTgggdggdgsso',
  '.oSTTTSSSSsso.',
  '.oHwwwwwwwkko.',
  'oHHwwwwwwwwkko',
  'oHwwwwwwwwwkko',
  'oHwwwwwwwwwkko',
  'oHwwwwwwwwkkko',
  '.oHwwwwwwkkko.',
  '..owwwwkkkko..',
  '...oooooooo...',
]

/** Draws it standing, with the middle of its base at x, y. For the top of another piece: it has no shadow. */
export function drawMate(context: CanvasRenderingContext2D, x: number, y: number) {
  pixels(context, x - 7, y - mate.length, mate, {
    o: outline,
    T: steel.highlight,
    S: steel.base,
    s: steel.shadow,
    G: moss.highlight,
    g: moss.base,
    d: moss.shadow,
    H: walnut.highlight,
    w: walnut.base,
    k: walnut.shadow,
  })
}
