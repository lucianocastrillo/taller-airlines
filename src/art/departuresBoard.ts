import { left, type Sprite } from '../engine/sprite.ts'
import { picture, turned } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { iron } = palette.metal
const { slate, teal } = palette.upholstery
const { cream } = palette.clothes
const { amber, green } = palette.signal

// "DEPARTURES"
const title = [
  '##..###.###.###.##..###.#.#.##..###.###',
  '#.#.#...#.#.#.#.#.#..#..#.#.#.#.#...#..',
  '#.#.##..###.###.##...#..#.#.##..##..###',
  '#.#.#...#...#.#.#.#..#..#.#.#.#.#.....#',
  '##..###.#...#.#.#.#..#..###.#.#.###.###',
]
const flights = [
  // "09:00 DAY ONE"
  [
    '###.###...###.###...##..###.#.#...###.##..###',
    '#.#.#.#.#.#.#.#.#...#.#.#.#.#.#...#.#.#.#.#..',
    '#.#.###...#.#.#.#...#.#.###.###...#.#.#.#.##.',
    '#.#...#.#.#.#.#.#...#.#.#.#..#....#.#.#.#.#..',
    '###.###...###.###...##..#.#..#....###.#.#.###',
  ],
  // "10:30 CLOUDS"
  [
    '.#..###...###.###...###.#...###.#.#.##..###',
    '##..#.#.#...#.#.#...#...#...#.#.#.#.#.#.#..',
    '.#..#.#....##.#.#...#...#...#.#.#.#.#.#.###',
    '.#..#.#.#...#.#.#...#...#...#.#.#.#.#.#...#',
    '###.###...###.###...###.###.###.###.##..###',
  ],
  // "12:15 SUNRISE"
  [
    '.#..###....#..###...###.#.#.##..##..#.###.###',
    '##....#.#.##..#.....#...#.#.#.#.#.#.#.#...#..',
    '.#..###....#..###...###.#.#.#.#.##..#.###.##.',
    '.#..#...#..#....#.....#.#.#.#.#.#.#.#...#.#..',
    '###.###...###.###...###.###.#.#.#.#.#.###.###',
  ],
  // "14:20 STARS"
  [
    '.#..#.#...###.###...###.###.###.##..###',
    '##..#.#.#...#.#.#...#....#..#.#.#.#.#..',
    '.#..###...###.#.#...###..#..###.##..###',
    '.#....#.#.#...#.#.....#..#..#.#.#.#...#',
    '###...#...###.###...###..#..#.#.#.#.###',
  ],
]

// It starts away from the corner, where a sign on the other wall would cover it.
const still = turned(['SW'], {
  size: [4, 1],
  height: 68,
  hung: true,
  parts: [
    [4, 0, 24, 59, 2, 39, iron],
    [4, 2, 62, 59, 0, 1, iron.highlight],
    [5, 2, 25, 57, 0, 37, slate.shadow],
    [5, 2, 53, 57, 0, 9, teal],
    [5, 2, 53, 57, 0, 1, teal.shadow],
    ...picture(14, 2, 60, title, { '#': cream.highlight }),
    ...flights.flatMap((rows, i) => picture(7, 2, 50 - 7 * i, rows, { '#': i === 0 ? palette.glass.clear.base : cream.highlight })),
  ],
}).SW

const board: Sprite = {
  ...still,
  animation: { frames: 2, frameMs: 600 },
  draw(context, frame) {
    still.draw(context, frame)
    flights.forEach((_, i) => {
      const light = i === 0 ? amber : green
      const off = i === 0 && frame === 1
      left(context, 57, 2, 47 - 7 * i, 3, 3, off ? light.shadow : light.base)
      if (!off) left(context, 58, 2, 48 - 7 * i, 1, 1, light.highlight)
    })
  },
}

// The first flight is boarding: its light blinks. Only for the wall along x.
export const departuresBoard = { SW: board }
