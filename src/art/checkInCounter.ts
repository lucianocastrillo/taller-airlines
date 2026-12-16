import { picture, turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { oak, birch } = palette.wood
const { brass, iron, steel } = palette.metal
const { pine } = palette.upholstery
const { cream, azure, navy, brick } = palette.clothes
const { blue, green } = palette.signal

const plane = ['...#.....', '...##....', '#...##...', '#########', '#...##...', '...##....', '...#.....']
// "23": the weight of the suitcase.
const weight = ['###.###', '..#...#', '###.###', '#.....#', '###.###']

// A screen on its foot, with a plane on it.
function screen(u: number): Part[] {
  return [
    [u + 3, 5, 26, 7, 5, 1, iron],
    [u + 5, 6, 27, 3, 3, 3, iron],
    [u, 6, 30, 13, 3, 12, iron],
    [u + 1, 9, 31, 11, 0, 10, blue.shadow],
    [u + 1, 9, 40, 11, 0, 1, blue],
    ...picture(u + 2, 9, 38, plane, { '#': blue.highlight }),
  ]
}

function desk(u: number): Part[] {
  return [
    [u, 4, 0, 32, 8, 3, iron],
    [u, 3, 3, 32, 10, 20, oak],
    ...[1, 17].flatMap((panel): Part[] => [
      [u + panel, 13, 5, 14, 0, 14, oak.shadow],
      [u + panel + 1, 13, 5, 13, 0, 13, pine],
      [u + panel + 1, 13, 17, 13, 0, 1, pine.highlight],
    ]),
    [u, 13, 20, 32, 0, 1, brass],
    [u, 2, 23, 32, 12, 3, birch],
    [u, 14, 25, 32, 0, 1, birch.highlight],
  ]
}

// Two desks with the baggage scale between them. The talent is served at the front.
export const checkInCounter = turned(['SW'], {
  size: [5, 1],
  height: 44,
  base: [0, 3, 80, 11],
  parts: [
    ...desk(0),
    ...screen(2),
    // A contract to sign, with its pen.
    [19, 6, 26, 8, 6, 1, cream],
    [28, 7, 26, 1, 5, 1, navy],

    [32, 2, 0, 16, 13, 4, steel],
    [32, 15, 1, 16, 0, 1, steel.shadow],
    [38, 2, 4, 4, 2, 27, steel],
    [34, 2, 31, 12, 3, 9, iron],
    [35, 5, 32, 10, 0, 7, green.shadow],
    ...picture(36, 5, 37, weight, { '#': green.highlight }),
    [34, 6, 4, 12, 6, 15, azure],
    [36, 12, 4, 1, 0, 15, azure.shadow],
    [43, 12, 4, 1, 0, 15, azure.shadow],
    [38, 8, 19, 4, 2, 2, iron],

    ...desk(48),
    ...screen(65),
    // Passports.
    [52, 7, 26, 6, 5, 1, brick],
    [52, 7, 27, 6, 5, 1, navy],
  ],
})
