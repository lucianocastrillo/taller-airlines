import { picture, turned, type Part } from '../engine/turned.ts'
import { textPixels } from '../ui/fonts/pixelFont.ts'
import { palette, type Ramp } from '../ui/palette.ts'

const { cream } = palette.clothes
const { steel, iron } = palette.metal
const { teal, slate } = palette.upholstery

const icons = {
  ticket: ['...........', '##########.', '##.####.##.', '#######.##.', '##.####.##.', '##.#######.', '##.####.##.', '##########.', '...........'],
  shield: ['....##.....', '.########..', '.#######.#.', '.######.##.', '.#.###.###.', '.##.#.####.', '..###.###..', '...#####...', '.....#.....'],
  plane: ['....##.....', '.....##....', '#....###...', '##...####..', '###########', '##...####..', '#....###...', '.....##....', '....##.....'],
  crate: ['###########', '#.#######.#', '##.#####.##', '###.###.###', '####.#.####', '###.###.###', '##.#####.##', '#.#######.#', '###########'],
  cup: ['..#...#....', '...#...#...', '..#...#....', '...........', '#########..', '#########.#', '#########.#', '##########.', '.#######...'],
  wheel: ['##.......##', '##.......##', '##..###..##', '###########', '.#########.', '....###....', '....###....', '....###....', '..#######..'],
}
const arrows = {
  left: ['....#....', '...##....', '..#######', '.########', '..#######', '...##....', '....#....'],
  right: ['....#....', '....##...', '#######..', '########.', '#######..', '....##...', '....#....'],
  down: ['...###...', '...###...', '...###...', '.#######.', '..#####..', '...###...', '....#....'],
}

function board(width: number, frame: Ramp, plate: Ramp, content: (start: number) => Part[]) {
  const tiles = Math.ceil(width / 16)
  const start = Math.floor((16 * tiles - width) / 2)
  return turned(['SW', 'SE'], {
    size: [tiles, 1],
    height: 68,
    hung: true,
    parts: [
      [start, 0, 45, width, 2, 18, frame],
      [start, 2, 62, width, 0, 1, frame.highlight],
      [start + 1, 2, 46, width - 2, 0, 16, plate],
      [start + 1, 2, 61, width - 2, 0, 1, plate.shadow],
      ...content(start),
    ],
  })
}

// The name of an area with its icon. As long as its text needs: its size says how many tiles.
export function areaSign(text: string, icon: keyof typeof icons) {
  const rows = textPixels(text)
  return board(rows[0].length + 19, steel, teal, (start) => [
    ...picture(start + 3, 2, 58, icons[icon], { '#': cream.highlight }),
    ...picture(start + 17, 2, 59, rows, { '#': cream.highlight }),
  ])
}

// The way to an area. Left and right are those of the screen, and down is for what is under the sign.
export function directionSign(text: string, icon: keyof typeof icons, arrow: keyof typeof arrows) {
  const rows = textPixels(text)
  const width = rows[0].length + 32
  return board(width, iron, slate, (start) => {
    const arrowStart = arrow === 'left' ? start + 3 : start + width - 12
    const iconStart = arrow === 'left' ? start + 15 : start + 3
    return [
      ...picture(arrowStart, 2, 57, arrows[arrow], { '#': palette.glass.clear.base }),
      ...picture(iconStart, 2, 58, icons[icon], { '#': cream.highlight }),
      ...picture(iconStart + 14, 2, 59, rows, { '#': cream.highlight }),
    ]
  })
}
