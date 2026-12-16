import { picture, turned } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { iron } = palette.metal
const { cream, navy, coral, azure } = palette.clothes

// A laptop, a bag and a shoe, each over its tray.
const art = [
  '.nnnnnnn....ccc.........',
  '.naaaaan...c...c...nnn..',
  '.naaaaan..ccccccc..nnn..',
  '.naaaaan..ccccccc..nnnn.',
  '.nnnnnnn..ccccccc..nnnnn',
  'nnnnnnnnn.ccccccc..nnnnn',
  '........................',
  'a.......a.a.....a.a....a',
  'aaaaaaaaa.aaaaaaa.aaaaaa',
]

// What goes in the trays, in pictures. Two tiles long, low enough to hang under a sign.
export const securityNotice = turned(['SW', 'SE'], {
  size: [2, 1],
  height: 68,
  hung: true,
  parts: [
    [2, 0, 25, 28, 1, 17, iron],
    [2, 1, 41, 28, 0, 1, iron.highlight],
    [3, 1, 26, 26, 0, 15, cream],
    [3, 1, 38, 26, 0, 3, navy],
    ...picture(4, 1, 36, art, { n: navy, a: azure.shadow, c: coral }),
  ],
})
