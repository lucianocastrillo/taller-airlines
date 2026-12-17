import { pixels } from '../../engine/sprite.ts'
import { outline, palette, type Ramp } from '../../ui/palette.ts'

// What the mini-games show, seen from the front. Each is drawn from the top left corner of its own canvas.
type Picture = { width: number; height: number; draw: (context: CanvasRenderingContext2D) => void }

const { clothes, metal, wood, upholstery, laminate, glass, signal } = palette

function picture(rows: string[], colors: Record<string, string>): Picture {
  return { width: rows[0].length, height: rows.length, draw: (context) => pixels(context, 0, 0, rows, { o: outline, ...colors }) }
}

const paper = { H: clothes.cream.highlight, p: clothes.cream.base, s: clothes.cream.shadow, i: clothes.charcoal.highlight }

const contractRows = (last: string[]) => [
  'oooooooooooooo..',
  'oHHHHHHHHHHppoo.',
  'oHttttttttHppsoo',
  'oHttttttttHpoooo',
  'oHpppppppppppppo',
  'oHpiiiiiiiiiippo',
  'oHpppppppppppppo',
  'oHpiiiiiiiippppo',
  'oHpppppppppppppo',
  ...last,
  'oHssssssssssssso',
  'oooooooooooooooo',
]
export const contract = picture(
  contractRows(['oHpppppppppppppo', 'oHpppppppppppppo', 'oHpccccccccccppo', 'oHpppppppppppppo']),
  { ...paper, t: upholstery.teal.base, c: clothes.coral.base },
)
export const signedContract = picture(
  contractRows(['oHppnppnpppnpppo', 'oHpnpnnpnnpnnppo', 'oHpncccccccccppo', 'oHpppppppppppppo']),
  { ...paper, t: upholstery.teal.base, c: clothes.coral.base, n: clothes.navy.base },
)

export const papers = {
  id: picture(
    [
      'oooooooooooooooooo',
      'obbbbbbbbbbbbbbbbo',
      'obbbbbbbbbbbbbbbBo',
      'oHHHHHHHHHHHHHHHpo',
      'oHoooooppppppppppo',
      'oHohhhopiiiiiiippo',
      'oHohkhoppppppppppo',
      'oHokkkopiiiiippppo',
      'oHotttoppppppppppo',
      'oHoooooppiiiiiippo',
      'oHsssssssssssssspo',
      'oooooooooooooooooo',
    ],
    { ...paper, b: clothes.azure.shadow, B: clothes.navy.base, h: wood.walnut.shadow, k: palette.skin.honey.base, t: upholstery.teal.base },
  ),
  diploma: picture(
    [
      'oooooooooooooooooo',
      'ogHHHHHHHHHHHHHHgo',
      'oHppiiiiiiiiiippso',
      'oHppppppppppppppso',
      'oHpiiiiiiiiiiiipso',
      'oHppppppppppppppso',
      'oHpiiiiiiippGGppso',
      'oHpppppppppGggdpso',
      'oHpiiiiiippGggdpso',
      'oHppppppppppddppso',
      'ogsssssssssrssrsgo',
      'ooooooooooorooroo.',
    ],
    { ...paper, G: clothes.gold.highlight, g: clothes.gold.base, d: clothes.gold.shadow, r: clothes.brick.base },
  ),
  bank: picture(
    [
      'oooooooooooooooooo',
      'oHHHHHHHHHHHHHHppo',
      'oHpppmmpppiiiiippo',
      'oHpmmmmmmppppppppo',
      'oHmmmmmmmmiiiiippo',
      'oHpmpmmpmppppppppo',
      'oHpmpmmpmpiiiiippo',
      'oHmmmmmmmmpppppppo',
      'oHpppppppppppppppo',
      'oHpiiiiiiiiiiiippo',
      'oHsssssssssssssspo',
      'oooooooooooooooooo',
    ],
    { ...paper, m: clothes.moss.shadow },
  ),
}

const phoneRows = [
  '....oooooooooooooooooo....',
  '..ooHHHHHHHHHHHHHHHHHHoo..',
  '.oHccccccccccccccccccccso.',
  'oHccccccccccccccccccccccso',
  'occccsooooooooooooooccccso',
  'occccso.oHccccccso.occccso',
  'osssso.oHccccccccso.osssso',
  '.oooo.oHccoooooocco..oooo.',
  '.....oHccowwowwowcco......',
  '.....oHccowwowwowccso.....',
  '....oHcccoooooooocccso....',
  '....oHcccowwowwowcccso....',
  '...oHccccowwowwowccccso...',
  '...oHcccccoooooocccccso...',
  '..oHcccccccccccccccccsso..',
  '..osssssssssssssssssssso..',
  '...oooooooooooooooooooo...',
]
export const phone = picture(phoneRows, {
  H: clothes.coral.highlight,
  c: clothes.coral.base,
  s: clothes.coral.shadow,
  w: clothes.cream.base,
})

const waves = ['..w.....', '.ww..w..', 'ww..ww..', 'w..ww..w', 'w..w..ww', 'w..w..w.', 'w..w..w.', 'w..w..ww', 'w..ww..w', 'ww..ww..', '.ww..w..', '..w.....']
const mirrored = waves.map((row) => [...row].reverse().join(''))
/** The sound of the phone, for one side or the other of it. */
export const ringLeft = picture(waves, { w: clothes.gold.shadow })
export const ringRight = picture(mirrored, { w: clothes.gold.shadow })

const kettleRows = [
  '........oooo..........',
  '.......okkkko.........',
  '........okko..........',
  '.....oooooooooo.......',
  '...ooTTTTTTTTSSoo.....',
  '..oTTTTTTTSSSSSSsoooo.',
  '.oTTHHTTTTSSSSSSssoSso',
  '.oTHHTTTTTSSSSSSSsoSso',
  'ooTHTTTTTSSSSSSSSssso.',
  'ooTTTTTTTSSSSSSSSsso..',
  'ooTTTTTTTSSSSSSSsso...',
  '.oTTTTTTTSSSSSSSsso...',
  '.ossssssssssssssssso..',
  '..oooooooooooooooooo..',
]
const steel = { T: metal.steel.highlight, H: clothes.cream.highlight, S: metal.steel.base, s: metal.steel.shadow, k: metal.iron.base }

export const ingredients = {
  yerba: picture(
    [
      '..oooooooooo..',
      '.oMMMMMMMMmmo.',
      '.ommmmmmmmddo.',
      'oMMmmmmmmmmmdo',
      'oMmccccccccmdo',
      'oMmccccmcccmdo',
      'oMmcccmmcccmdo',
      'oMmccmmmcccmdo',
      'oMmccmmccccmdo',
      'oMmcmccccccmdo',
      'oMmccccccccmdo',
      'oMmmmmmmmmmmdo',
      'oddddddddddddo',
      '.oooooooooooo.',
    ],
    { M: upholstery.moss.highlight, m: upholstery.moss.base, d: upholstery.moss.shadow, c: clothes.cream.base },
  ),
  water: picture(kettleRows, steel),
  straw: picture(
    [
      '..........oo..',
      '.........oGgo.',
      '........oGgdo.',
      '........oTso..',
      '.......oTso...',
      '.......oTso...',
      '......oTso....',
      '......oTso....',
      '.....oTso.....',
      '.....oTso.....',
      '....oTso......',
      '...oTTso......',
      '...oTsso......',
      '....ooo.......',
    ],
    { G: clothes.gold.highlight, g: clothes.gold.base, d: clothes.gold.shadow, T: metal.steel.highlight, s: metal.steel.base },
  ),
}

/** The kettle on its burner, with steam and a red flame when it boils. frame moves the steam. */
export function drawKettle(context: CanvasRenderingContext2D, x: number, y: number, boiling: boolean, frame: number) {
  pixels(context, x, y, kettleRows, { o: outline, ...steel })
  const burner = ['.oooooooooooooooooo.', '.oiiiiiiiiiiiiiiiio.', '.oooooooooooooooooo.']
  pixels(context, x, y + 18, burner, { o: outline, i: metal.iron.base })
  const flame = boiling ? signal.red : signal.blue
  for (let i = 0; i < 5; i++) {
    context.fillStyle = flame.base
    context.fillRect(x + 4 + i * 3, y + (boiling ? 14 : 16), 2, boiling ? 4 : 2)
    context.fillStyle = flame.highlight
    context.fillRect(x + 4 + i * 3, y + 17, 2, 1)
  }
  if (!boiling) return
  const steam = ['..ww...ww..', '.ww...ww...', '.ww...ww...', '..ww...ww..', '...ww...ww.', '...ww...ww.', '..ww...ww..']
  pixels(context, x + 5 + (frame % 2), y - 9 - (frame % 2), steam, { w: laminate.pale.shadow })
}

/** A large mate with what is already in it: nothing, yerba, or yerba and water. */
export function drawGourd(context: CanvasRenderingContext2D, x: number, y: number, added: number) {
  const inside = [wood.walnut.shadow, upholstery.moss.base, upholstery.moss.highlight][added]
  const speck = [wood.walnut.shadow, upholstery.moss.shadow, glass.clear.highlight][added]
  const rows = [
    '......oooooooooooooo......',
    '...oooTTTTTTTTTTTSSSooo...',
    '..oTTTyyyyyyyyyyyyyySSSo..',
    '.oTTyyyyvyyyyyvyyyyyyySSo.',
    '.oTTyyvyyyyvyyyyyyvyyySSo.',
    '.oTTyyyyyvyyyyyvyyyyyySSo.',
    '..oSSSyyyyyyvyyyyyyysssSo.',
    '...oSSSSSSSSSSSSSsssssoo..',
    '...owooossssssssssooowo...',
    '..oHHwwwoooooooooowwwkko..',
    '.oHHHwwwwwwwwwwwwwwwwkkko.',
    '.oHHwwwwwwwwwwwwwwwwwkkko.',
    'oHHwwwwwwwwwwwwwwwwwwwkkko',
    'oHHwwwwwwwwwwwwwwwwwwwkkko',
    'oHHwwwwwwwwwwwwwwwwwwwkkko',
    'oHwwwwwwwwwwwwwwwwwwwwkkko',
    'oHwwwwwwwwwwwwwwwwwwwkkkko',
    '.owwwwwwwwwwwwwwwwwwwkkko.',
    '.owwwwwwwwwwwwwwwwwwkkkko.',
    '..owwwwwwwwwwwwwwwkkkkko..',
    '...okwwwwwwwwwwwkkkkkko...',
    '....ookkkkkkkkkkkkkkoo....',
    '......oooooooooooooo......',
  ]
  pixels(context, x, y, rows, {
    o: outline,
    T: metal.steel.highlight,
    S: metal.steel.base,
    s: metal.steel.shadow,
    y: inside,
    v: speck,
    H: wood.walnut.highlight,
    w: wood.walnut.base,
    k: wood.walnut.shadow,
  })
}

const containerOf = (color: Ramp) =>
  picture(
    [
      'oooooooooooooooooooooooooo',
      'oHHHHHHHHHHHHHHHHHHHHHHHHo',
      'oHccsHccsHccsHccsHccsHccso',
      ...Array(9).fill('oHccsHccsHccsHccsHccsHccso'),
      'osssssssssssssssssssssssso',
      'oooooooooooooooooooooooooo',
    ],
    { H: color.highlight, c: color.base, s: color.shadow },
  )
export const containerArt = { baggage: containerOf(clothes.gold), laptops: containerOf(upholstery.teal), mail: containerOf(clothes.plum) }

/** The belt seen from its side, as long as the canvas. Its rollers turn with the time. */
export function drawBelt(context: CanvasRenderingContext2D, width: number, y: number, moved: number) {
  context.fillStyle = outline
  context.fillRect(0, y, width, 14)
  context.fillStyle = metal.iron.base
  context.fillRect(0, y + 1, width, 4)
  context.fillStyle = metal.steel.shadow
  for (let x = (moved % 12) - 12; x < width; x += 12) context.fillRect(x, y + 1, 2, 4)
  context.fillStyle = laminate.slate.base
  context.fillRect(0, y + 6, width, 7)
  context.fillStyle = laminate.slate.highlight
  for (let x = 5; x < width; x += 14) context.fillRect(x, y + 8, 4, 3)
}

/** The hook over the belt, with its middle at x. It lights up over something. */
export function drawHook(context: CanvasRenderingContext2D, x: number, reach: number, on: boolean) {
  const light = on ? signal.amber.base : signal.amber.shadow
  const side = ['oooo', 'ollo', 'ollo', 'olo.', 'olo.', 'olo.', 'olo.', 'oo..']
  pixels(context, x - reach, 0, side, { o: outline, l: light })
  pixels(context, x + reach - 4, 0, side.map((row) => [...row].reverse().join('')), { o: outline, l: light })
  context.fillStyle = outline
  context.fillRect(x - reach, 0, 2 * reach, 4)
  context.fillStyle = light
  context.fillRect(x - reach + 1, 1, 2 * reach - 2, 2)
}

/** The traffic light of the scanner. */
export function drawLight(context: CanvasRenderingContext2D, x: number, y: number, green: boolean) {
  const colors = { o: outline, i: metal.iron.base, r: green ? signal.red.shadow : signal.red.base, g: green ? signal.green.base : signal.green.shadow }
  const lamp = (key: string) => [`oii${key.repeat(4)}iio`, ...Array(4).fill(`oi${key.repeat(6)}io`), `oii${key.repeat(4)}iio`]
  pixels(context, x, y, ['oooooooooo', ...lamp('r'), 'oiiiiiiiio', ...lamp('g'), 'oooooooooo'], colors)
}
