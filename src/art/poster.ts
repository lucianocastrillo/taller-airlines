import { picture, turned } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { slate } = palette.laminate
const { dusk, night } = palette.sky
const { cream, coral, pine } = palette.clothes

const art = [
  'dddddddddddddddddddddd',
  'ddddddddddddddddddwddd',
  'ddddddddddddddddwwdddd',
  'ddddddddwddddwwwdddddd',
  'dddddddddwwwwwdddddddd',
  'ddddddddddwwwwdddddddd',
  'dddddddddwwdwwdddddddd',
  'ddddddddddddddwddddddd',
  'bdbdbdbdbdbdbdbdbdbdbd',
  'bbbbbbbbbbbbbbbbbbbbbb',
  'bbbbbbbbbbbbbhhhhbbbbb',
  'bbbbbbbbbbbbhhhhhhbbbb',
  'hbhbhbhbhbhhhhhhhhhbhb',
  'hhhhhwwhhhhhhhhhhhhhhh',
  'hhhhwwwwhhhhhhhhhhhhhh',
  'hhhmwwmmmhhhhhhmmhhhhh',
  'hhmmmmmmmmhhhmmmmmmhhh',
  'hmmmmmmmmmmmmmmmmmmmmh',
  'mmmmmppmmmmmmmmmppmmmm',
  'mppppppppppmmpppppppmm',
  'pppppppppppppppppppppp',
  'pppppppppppppppppppppp',
]

// A place to fly to. Two tiles long.
export const poster = turned(['SW', 'SE'], {
  size: [2, 1],
  height: 68,
  hung: true,
  parts: [
    [3, 0, 25, 26, 1, 32, slate],
    [3, 1, 56, 26, 0, 1, slate.highlight],
    [4, 1, 26, 24, 0, 30, cream],
    ...picture(5, 1, 54, art, {
      d: night.highlight,
      b: dusk.shadow,
      h: dusk,
      m: coral.shadow,
      p: pine,
      w: cream.highlight,
    }),
    [7, 1, 29, 18, 0, 2, palette.upholstery.teal],
    [10, 1, 27, 12, 0, 1, palette.upholstery.teal.shadow],
  ],
})
