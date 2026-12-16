import { HALF_HEIGHT } from '../engine/iso.ts'
import type { Character } from '../engine/room.ts'
import { drawSprite, pixels, type Sprite } from '../engine/sprite.ts'
import { outline, palette, type Ramp } from '../ui/palette.ts'

const { skin, hair, shoes, clothes } = palette

const rows = [
  '.....hhhhh......',
  '...hhHHHhhhh....',
  '..hhHHhhhhhhh...',
  '..hHhhhhhhhhj...',
  '..hhhhhhhhhhj...',
  '..hhhsssssshj...',
  '..hhsSssssssj...',
  '..hhssosssoss...',
  '..hsssosssoss...',
  '..jssssssssst...',
  '...tssssssst....',
  '....tsstttt.....',
  '......tttt......',
  '...CCCcccccd....',
  '..CCccccccccd...',
  '..CcdcccccCdd...',
  '..CcdcccccCdd...',
  '..CcdcccccCdd...',
  '..CcdcccccCdd...',
  '..CcdcccccCdd...',
  '..ssdcccccdst...',
  '..ssdcccccdst...',
  '....pppppppq....',
  '....pppqpppq....',
  '....pppqpppq....',
  '....pppqpppq....',
  '....pppqpppq....',
  '....pppqpppq....',
  '...ffffgffffg...',
  '...fffggfffgg...',
]

// Stand-in to check sizes and depth, always looking to the front.
export function person(shirt: Ramp): Pick<Character, 'draw'> {
  const sprite: Sprite = {
    size: [1, 1],
    height: 24,
    draw(context) {
      pixels(context, -8, -20, rows, {
        h: hair.brown.base,
        H: hair.brown.highlight,
        j: hair.brown.shadow,
        s: skin.honey.base,
        S: skin.honey.highlight,
        t: skin.honey.shadow,
        o: outline,
        c: shirt.base,
        C: shirt.highlight,
        d: shirt.shadow,
        p: clothes.charcoal.base,
        q: clothes.charcoal.shadow,
        f: shoes.cream.base,
        g: shoes.cream.shadow,
      })
    },
  }
  // The sprite starts at the back corner of the tile, half a tile above the feet.
  return { draw: (context, time) => drawSprite(context, sprite, 0, -HALF_HEIGHT, time) }
}
