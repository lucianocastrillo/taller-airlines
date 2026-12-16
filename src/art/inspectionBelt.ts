import { box, left, right, top, type Sprite } from '../engine/sprite.ts'
import { palette, type Ramp } from '../ui/palette.ts'

const { metal, clothes, signal, glass, upholstery } = palette

const LENGTH = 96
const BELT = 12
// The trays come out of a low box, go through the scanner and end in another box.
const BOX = 8
const SCANNER = { start: 26, end: 54 }
const TRAY = 14
const THINGS = ['laptop', 'bag', 'shoes'] as const
// Between trays. A multiple of the 8 units between slats, so the loop closes for both.
const SPACING = 32

// Trays with things in them move along x through the scanner, one unit per frame.
export const inspectionBelt: Sprite = {
  size: [6, 1],
  height: 46,
  shadow: [3, 2, 96, 14],
  animation: { frames: SPACING * THINGS.length, frameMs: 80 },
  draw(context, frame) {
    for (const u of [2, 60, 80]) box(context, u, 4, 0, 4, 10, 6, metal.iron)
    box(context, 0, 2, 6, LENGTH, 12, BELT - 6, metal.steel)
    left(context, 0, 14, 11, LENGTH, 1, metal.steel.highlight)
    left(context, 0, 14, 7, LENGTH, 2, upholstery.teal.base)
    top(context, 0, 4, BELT, LENGTH, 9, metal.iron.base)
    for (let u = frame % 8; u < LENGTH; u += 8) top(context, u, 4, BELT, 1, 9, metal.iron.shadow)

    endBox(context, 0)
    right(context, BOX, 3, BELT, 10, 6, metal.iron.shadow)
    trays(context, frame, BOX, SCANNER.start)
    scanner(context, frame)
    trays(context, frame, SCANNER.end, LENGTH - BOX)
    endBox(context, LENGTH - BOX)
  },
}

// Just over what the trays carry: taller would hide them.
function endBox(context: CanvasRenderingContext2D, u: number) {
  box(context, u, 1, 0, BOX, 14, 19, metal.steel)
  left(context, u, 15, 18, BOX, 1, metal.steel.highlight)
  left(context, u, 15, 7, BOX, 2, upholstery.teal.base)
}

// Only what is between these two places along the belt.
function trays(context: CanvasRenderingContext2D, frame: number, from: number, to: number) {
  function piece(u: number, v: number, z: number, width: number, depth: number, height: number, ramp: Ramp) {
    const start = Math.max(u, from)
    const end = Math.min(u + width, to)
    if (start < end) box(context, start, v, BELT + z, end - start, depth, height, ramp)
  }
  const { azure, coral, brick, cream } = clothes
  THINGS.forEach((thing, i) => {
    const u = ((i * SPACING + frame + 18) % (SPACING * THINGS.length)) - BOX
    const inside = { highlight: azure.shadow, base: azure.shadow, shadow: azure.shadow }
    piece(u, 4, 0, TRAY, 9, 1, inside)
    piece(u, 4, 1, TRAY, 1, 2, azure)
    piece(u, 5, 1, 1, 7, 2, azure)
    if (thing === 'laptop') {
      piece(u + 3, 6, 1, 8, 5, 2, metal.steel)
      piece(u + 6, 8, 3, 2, 1, 0, metal.iron)
    } else if (thing === 'bag') {
      piece(u + 3, 6, 1, 8, 5, 4, coral)
      piece(u + 5, 8, 5, 4, 1, 1, brick)
    } else {
      for (const v of [6, 9]) {
        piece(u + 3, v, 1, 3, 2, 4, brick)
        piece(u + 6, v, 1, 4, 2, 2, cream)
      }
    }
    piece(u + TRAY - 1, 5, 1, 1, 7, 2, azure)
    piece(u, 12, 1, TRAY, 1, 2, azure)
  })
}

// A suitcase seen through: b its side, g and p what is inside.
const suitcase = ['....bbb....', '....b.b....', '.bbbbbbbbb.', '.b.gg..g.b.', '.b.gg.gggb.', '.b....ggpb.', '.bbbbbbbbb.']
const scanColors: Record<string, string> = { b: signal.blue.base, g: signal.green.base, p: signal.amber.base }

function scanner(context: CanvasRenderingContext2D, frame: number) {
  const { start, end } = SCANNER
  const { steel, iron } = metal
  const length = end - start
  box(context, start, 1, 0, length, 14, 38, steel)
  left(context, start, 15, 37, length, 1, steel.highlight)
  left(context, start, 15, 0, length, 3, iron.base)
  left(context, start, 15, 7, length, 2, upholstery.teal.base)
  for (let u = start + 1; u < end - 1; u += 4) left(context, u, 15, 11, 2, 2, signal.amber.base)

  // The screen, with a line that goes over the suitcase.
  left(context, start + 2, 15, 17, 17, 15, iron.shadow)
  left(context, start + 3, 15, 18, 15, 13, glass.smoked.shadow)
  // 16 steps in the loop and 15 columns: the last one waits at the edge.
  const line = Math.min(14, Math.floor(frame / 6))
  left(context, start + 3 + line, 15, 18, 1, 13, signal.blue.highlight)
  suitcase.forEach((row, j) =>
    [...row].forEach((key, i) => scanColors[key] && left(context, start + 5 + i, 15, 27 - j, 1, 1, scanColors[key])),
  )
  // Buttons, and two lights that blink while it works.
  const on = frame % 16 < 8
  left(context, start + 22, 15, 28, 3, 3, on ? signal.green.base : signal.green.shadow)
  left(context, start + 22, 15, 23, 3, 2, signal.red.base)
  left(context, start + 22, 15, 19, 3, 2, steel.shadow)
  box(context, start + 11, 6, 38, 6, 5, 2, iron)
  const { amber } = signal
  box(context, start + 12, 7, 40, 4, 3, 4, on ? amber : { highlight: amber.shadow, base: amber.shadow, shadow: amber.shadow })

  // The mouth, behind strips of rubber.
  right(context, end, 3, BELT, 10, 14, iron.shadow)
  for (const v of [4, 7, 10]) right(context, end, v, BELT + 5, 2, 9, iron.base)
}
