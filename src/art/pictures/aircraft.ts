import { logoCoral, palette } from '../../ui/palette.ts'

const { clothes, glass, metal, upholstery } = palette

// Pictures of the sky, for the window of the terminal and the takeoff. One character is one pixel.
// The tail has the Taller arrow mark (a).
export const plane = [
  'wwwwwwwwwwwwww..............................',
  'wwwwwaaaaaaaaw..............................',
  'wwwwwaaaaaaaaww.............................',
  'wwwwwwwwwaaaaww.............................',
  '.wwwwwwwaaaaaww.............................',
  '.wwwwwwaaawaawww............................',
  '.wwwwaaawwaawwww............................',
  '.wwwaaawwaawwwwww...........................',
  '.wwaaawwwaawwwwwww..........................',
  '.wwaawwwwaawwwwwwww.........................',
  '.wwwwwwwwwwwwwwwwwww........................',
  '.wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww......',
  '.wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww....',
  '.wwwwwgwwgwwgwwgwwgwwgwwgwwgwwgwwgwwgggww...',
  '..wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww..',
  '..ccccccccccccmmmmmmmmcccccccccccccccccccc..',
  '....ssssssssssmmmmmmmsssssssssssssssssss....',
  '.............mmmmmm.........................',
  '............mmmmm.eee.......kk..............',
  '...........mmm....eee.......kk..............',
]
export const planeColors: Record<string, string> = {
  a: logoCoral,
  c: upholstery.teal.base,
  w: clothes.cream.highlight,
  s: clothes.cream.shadow,
  g: glass.smoked.shadow,
  m: metal.steel.shadow,
  e: metal.iron.base,
  k: metal.iron.shadow,
}
export const cloud = ['.....wwww.......', '..wwwwwwwwww....', '.wwwwwwwwwwwwww.', 'ssssssssssssssss']
