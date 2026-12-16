import type { Sprite } from '../engine/sprite.ts'
import { picture, turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { steel, iron } = palette.metal
const { green, amber, red, blue } = palette.signal
const { cream } = palette.clothes
const { walnut } = palette.wood

const speed = ['..####..', '.#....#.', '#....n.#', '#...n..#', '#..n...#', '#......#', '.#....#.', '..####..']
const altitude = ['..####..', '.#.n..#.', '#..n...#', '#..n...#', '#...nn.#', '#......#', '.#....#.', '..####..']
// Sky over ground, with the wings of the plane across.
const horizon = [
  'ssssssssssssss',
  'ssssssswssssss',
  'ssssssssssssss',
  'sssssssssssssg',
  'sswwwsswsswwwg',
  'ssssgggggggggg',
  'gggggggwgggggg',
  'gggggggggggggg',
]
const radar = ['...rrrr...', '.rr.r..rr.', '.r..r...r.', 'r...r.b..r', 'r...rr...r', 'r........r', '.rr....rr.', '...rrrr...']

const colors = {
  '#': cream.base,
  n: amber.base,
  s: blue.base,
  g: walnut.highlight,
  w: cream.highlight,
  r: green.base,
  b: green.highlight,
}

// What one pilot has in front: two dials, the horizon between them and the control wheel.
function station(u: number): Part[] {
  return [
    ...picture(u, 7, 21, speed, colors),
    ...picture(u + 11, 7, 21, horizon, colors),
    ...picture(u + 28, 7, 21, altitude, colors),
    [u + 17, 10, 13, 2, 2, 2, iron],
    [u + 13, 10, 15, 10, 2, 2, steel],
    [u + 12, 10, 16, 2, 2, 4, steel],
    [u + 22, 10, 16, 2, 2, 4, steel],
  ]
}

const lights = [green, amber, green, red, blue, green, amber, green, green, red, amber, blue]

function panelAt(frame: number) {
  return turned(['SW'], {
    size: [6, 1],
    height: 24,
    base: [0, 1, 96, 12],
    parts: [
      [0, 1, 0, 96, 11, 3, iron],
      [0, 1, 3, 96, 12, 10, steel],
      [0, 1, 13, 96, 6, 10, iron],
      [0, 1, 22, 96, 8, 2, iron],
      ...station(4),
      ...picture(43, 7, 21, radar, colors),
      ...station(56),
      ...lights.flatMap((light, i): Part[] => {
        // A third of them are off in each frame but the first, which is the still one.
        const on = frame === 0 || (i + frame) % 3 > 0
        return [
          [2 + 8 * i, 13, 8, 4, 0, 3, iron.shadow],
          [3 + 8 * i, 13, 9, 2, 0, 1, on ? light.highlight : light.shadow],
          [3 + 8 * i, 13, 8, 2, 0, 1, on ? light.base : light.shadow],
          [2 + 8 * i, 13, 5, 1, 0, 2, iron.base],
          [5 + 8 * i, 13, 5, 1, 0, 2, iron.base],
        ]
      }),
      [0, 13, 12, 96, 0, 1, steel.highlight],
    ],
  }).SW
}

const frames = [0, 1, 2, 3].map(panelAt)

// Goes under the windshield, and is as long.
export const cockpitPanel: Sprite = {
  ...frames[0],
  animation: { frames: frames.length, frameMs: 700 },
  draw: (context, frame) => frames[frame].draw(context, frame),
}
