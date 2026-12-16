import { drawSprite, box, left, pixels, pixelsAlongY, right, top, type Sprite } from '../../engine/sprite.ts'
import { dropShadow, outline, palette, type Ramp } from '../../ui/palette.ts'
import { textPixels } from '../../ui/fonts/pixelFont.ts'
import { nightPlane, NOSE } from './plane.ts'

const { clothes, glass, laminate, metal, night, signal, skin, sky, upholstery } = palette
const { apron, building, grass } = night
const { teal } = upholstery

type Context = CanvasRenderingContext2D
type Point = { x: number; y: number }

// The airport at night, in floor units from the nose of the plane: u toward its tail, v toward the wing in front.
// The terminal is ahead of the nose, the runway behind the far wing, and the sky starts where the land ends.
const LAND = { u: -100, v: -138 }
const FACADE = -20
const TERMINAL_END = -76
const RUNWAY = { from: -114, to: -88 }
const CART_V = -48

// What the plane takes on the screen, in art pixels from its nose.
export const PLANE_BOX = { left: -14, right: 152, top: -34, bottom: 66 }

// The same number for the same place, from 0 to 1.
function scatter(a: number, b: number) {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return value - Math.floor(value)
}

// Floodlights: u, v and radius of what they light.
const pools = [[60, 10, 92], [90, -70, 44], [0, 150, 60], [-10, 260, 60]]

function groundColor(u: number, v: number, odd: boolean) {
  if (u < LAND.u || v < LAND.v) return
  const along = Math.floor(u)
  const across = Math.floor(v)
  const field = (across < RUNWAY.from || (across >= RUNWAY.to && across < RUNWAY.to + 10)) || u > 230
  if (field) return scatter(along >> 1, across >> 1) > 0.93 ? grass.highlight : scatter(across, along) > 0.75 ? grass.shadow : grass.base
  if (across < RUNWAY.to) {
    if (across === RUNWAY.from + 2 || across === RUNWAY.to - 3) return laminate.gray.base
    const middle = (RUNWAY.from + RUNWAY.to) / 2
    if (Math.abs(v - middle) < 1 && (along + 1000) % 24 < 13) return laminate.gray.highlight
    return apron.shadow
  }
  // The line that the plane follows to the gate, and the stop of its wheels.
  if (Math.abs(v) < 1 && u > 16) return signal.amber.shadow
  if (Math.abs(v) < 8 && along === 16) return signal.amber.shadow
  let light = u < -2 ? 1.2 - (u - FACADE) / 18 : 0
  for (const [poolU, poolV, radius] of pools) light = Math.max(light, 1.35 - Math.hypot(u - poolU, v - poolV) / radius)
  const joint = (along + 1024) % 32 === 0 || (across + 1024) % 32 === 0
  if (light > 0.6) return joint ? apron.base : apron.highlight
  if (light > 0.42) return joint || odd ? apron.base : apron.highlight
  if (light > 0.15) return joint ? apron.shadow : apron.base
  return joint || (light > 0 && odd) || light <= 0 ? apron.shadow : apron.base
}

const TERMINAL_LENGTH = 24 * 16
const ROOF = 42
const passenger = ['.##.', '.##.', '####', '####', '####', '.##.', '.##.', '.##.']

// Along v, with its lit side toward the apron.
const terminal: Sprite = {
  size: [4, 24],
  height: 64,
  draw(context) {
    const width = 64
    box(context, 0, 0, 0, width, TERMINAL_LENGTH, ROOF, { ...building, highlight: building.base })
    // The edge of the roof and what is on it.
    top(context, width - 3, 0, ROOF, 3, TERMINAL_LENGTH, building.highlight)
    for (let v = 70; v < TERMINAL_LENGTH; v += 62) {
      box(context, 22, v, ROOF, 14, 20, 7, building)
      top(context, 25, v + 3, 49, 8, 5, building.shadow)
      top(context, 25, v + 11, 49, 8, 5, building.shadow)
    }
    right(context, width, 0, 38, TERMINAL_LENGTH, 1, teal.highlight)
    right(context, width, 0, 37, TERMINAL_LENGTH, 1, teal.base)
    // The departures hall, behind glass.
    for (let v = 4; v < TERMINAL_LENGTH - 12; v += 14) {
      right(context, width, v, 14, 12, 21, outline)
      right(context, width, v + 1, 15, 10, 19, clothes.gold.highlight)
      right(context, width, v + 1, 28, 10, 5, clothes.cream.base)
      right(context, width, v + 1, 15, 10, 2, clothes.gold.shadow)
      right(context, width, v + 6, 15, 1, 19, clothes.gold.shadow)
      const who = scatter(v, 3)
      context.save()
      context.translate(width, width / 2)
      if (who > 0.35) pixelsAlongY(context, v + 5 + Math.floor(who * 5), 24, passenger, { '#': building.shadow })
      context.restore()
    }
    // Downstairs, the doors for luggage.
    for (let v = 22; v < TERMINAL_LENGTH; v += 56) {
      right(context, width, v, 0, 13, 12, outline)
      right(context, width, v + 1, 0, 11, 11, building.shadow)
      right(context, width, v + 1, 9, 11, 2, signal.amber.base)
      right(context, width, v + 18, 8, 4, 2, signal.amber.highlight)
    }
    // The name, on a board over the roof.
    const name = textPixels('TALLER')
    const length = name[0].length + 7
    box(context, width - 5, 4, ROOF, 3, length, 18, laminate.slate)
    right(context, width - 2, 4, ROOF, length, 1, teal.highlight)
    context.save()
    context.translate(width - 2, (width - 2) / 2)
    pixelsAlongY(context, length, 57, name, { '#': clothes.cream.highlight })
    context.restore()
  },
}

const TOWER_HEIGHT = 43
// Stands on the roof of the terminal.
const tower: Sprite = {
  size: [2, 2],
  height: TOWER_HEIGHT,
  draw(context) {
    box(context, 8, 8, 0, 12, 12, 20, building)
    right(context, 20, 13, 7, 3, 5, signal.amber.highlight)
    box(context, 3, 3, 18, 22, 22, 3, building)
    box(context, 4, 4, 21, 20, 20, 11, teal)
    left(context, 5, 24, 23, 18, 7, glass.clear.highlight)
    right(context, 24, 5, 23, 18, 7, glass.clear.base)
    for (const at of [6, 12]) {
      left(context, 5 + at, 24, 23, 1, 7, outline)
      right(context, 24, 5 + at, 23, 1, 7, outline)
    }
    box(context, 2, 2, 32, 24, 24, 3, building)
    box(context, 13, 13, 35, 2, 2, 8, metal.iron)
  },
}

const mast: Sprite = {
  size: [1, 1],
  height: 80,
  draw(context) {
    box(context, 5, 5, 0, 6, 6, 3, building)
    box(context, 7, 7, 3, 2, 2, 66, metal.iron)
    box(context, 6, 1, 69, 4, 15, 4, metal.iron)
    left(context, 6, 16, 69, 4, 3, signal.amber.highlight)
    for (const v of [2, 7, 12]) right(context, 10, v, 69, 3, 3, clothes.cream.highlight)
  },
}

// From the terminal to the door of the plane.
const bridge: Sprite = {
  size: [4, 2],
  height: 24,
  draw(context) {
    box(context, 28, 19, 0, 4, 4, 12, metal.iron)
    box(context, 0, 15, 10, 49, 11, 12, laminate.gray)
    box(context, 40, 2, 10, 10, 24, 13, laminate.gray)
    for (const u of [3, 15, 27]) {
      left(context, u, 26, 14, 9, 5, outline)
      left(context, u + 1, 26, 15, 7, 3, signal.amber.highlight)
    }
    left(context, 0, 26, 11, 50, 1, teal.highlight)
    left(context, 42, 26, 13, 6, 7, outline)
    left(context, 43, 26, 14, 4, 5, signal.amber.highlight)
  },
}

const suitcases: Ramp[] = [clothes.gold, upholstery.teal, clothes.brick, clothes.azure, clothes.plum, clothes.moss]

function wagon(context: Context, u: number, v: number, first: number) {
  box(context, u, v, 1, 11, 8, 2, metal.iron)
  box(context, u + 1, v + 1, 3, 4, 6, 5, suitcases[first])
  box(context, u + 6, v + 1, 3, 4, 3, 4, suitcases[first + 1])
  box(context, u + 5, v + 4, 3, 5, 3, 6, suitcases[first + 2])
}

const cart: Sprite = {
  size: [3, 1],
  height: 14,
  draw(context) {
    wagon(context, 0, 2, 0)
    wagon(context, 14, 2, 3)
    box(context, 11, 5, 2, 3, 1, 1, metal.iron)
    box(context, 25, 5, 2, 3, 1, 1, metal.iron)
    box(context, 28, 2, 1, 13, 8, 5, teal)
    box(context, 29, 3, 6, 5, 6, 6, laminate.pale)
    left(context, 30, 9, 8, 3, 3, glass.smoked.shadow)
    right(context, 34, 4, 8, 4, 3, glass.smoked.base)
    right(context, 41, 3, 3, 2, 2, signal.amber.highlight)
    right(context, 41, 7, 3, 2, 2, signal.amber.highlight)
  },
}
const CART_LENGTH = 42

// Waiting next to the plane.
const loader: Sprite = {
  size: [2, 1],
  height: 14,
  draw(context) {
    wagon(context, 0, 4, 2)
    wagon(context, 15, 4, 1)
  },
}

const truck: Sprite = {
  size: [3, 1],
  height: 20,
  draw(context) {
    box(context, 0, 2, 1, 40, 11, 3, metal.iron)
    box(context, 0, 2, 4, 27, 11, 11, laminate.pale)
    left(context, 0, 13, 7, 27, 3, teal.base)
    box(context, 29, 2, 4, 10, 11, 9, teal)
    left(context, 32, 13, 8, 5, 4, glass.smoked.shadow)
    right(context, 39, 3, 8, 9, 4, glass.smoked.base)
    for (const u of [4, 20, 32]) left(context, u, 13, 0, 4, 4, outline)
  },
}

// Beyond the runway, in the dark.
const city: Sprite = {
  size: [40, 1],
  height: 60,
  draw(context) {
    for (let u = 0; u < 620; u += 18) {
      const height = 8 + Math.floor(scatter(u, 1) * 30)
      box(context, u, 0, 0, 14, 12, height, { highlight: night.sky.highlight, base: building.shadow, shadow: night.sky.base })
      for (let z = 3; z < height - 3; z += 5) {
        for (let i = 2; i < 12; i += 4) {
          const lit = scatter(u + i, z)
          if (lit > 0.55) left(context, u + i, 12, z, 2, 2, lit > 0.85 ? teal.highlight : signal.amber.shadow)
        }
      }
    }
  },
}

// Guides the plane with two lit wands, down, half way and up.
const marshaller = [
  ['....kk.....', '....ss.....', '....ss.....', '...yyyy....', '..yywwyy...', '..y.yy.y...', '.s..yy..s..', '.r..nn..r..', 'r...nn...r.', '....nn.....', '....oo.....'],
  ['....kk.....', '....ss.....', '....ss.....', 'rrsyyyysrr.', '...ywwy....', '....yy.....', '....yy.....', '....nn.....', '....nn.....', '....nn.....', '....oo.....'],
  ['r...kk...r.', '.r..ss..r..', '.s..ss..s..', '..yyyyyy...', '...ywwy....', '....yy.....', '....yy.....', '....nn.....', '....nn.....', '....nn.....', '....oo.....'],
]
const marshallerColors = {
  k: teal.highlight,
  s: skin.honey.base,
  y: signal.amber.base,
  w: clothes.cream.highlight,
  n: clothes.navy.highlight,
  o: outline,
  r: signal.red.highlight,
}

const moon = [
  '....######....',
  '..##########..',
  '.######ss####.',
  '.#####ssss###.',
  '#######ss#####',
  '##############',
  '###ss#########',
  '###ss#####ss##',
  '#########ssss#',
  '##########ss##',
  '.####ss######.',
  '.####ss######.',
  '..##########..',
  '....######....',
]

function rect(context: Context, x: number, y: number, width: number, height: number, color: string) {
  context.fillStyle = color
  context.fillRect(x, y, width, height)
}

// A light with a bright center and, when it is on, a little of its color around.
function light(context: Context, x: number, y: number, color: Ramp, on: boolean) {
  if (on) for (const [i, j] of [[-2, 0], [3, 1], [0, -2], [1, 3]]) rect(context, x + i, y + j, 1, 1, color.shadow)
  rect(context, x, y, 2, 2, on ? color.base : color.shadow)
  if (on) rect(context, x, y, 1, 1, color.highlight)
}

function layer(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')!
}

// Prepares what does not move for a canvas of that size, with the nose of the plane at a point, and returns the
// function that draws one moment. At time 0 every light is on: it is the still picture for reduced motion.
export function createNightScene(width: number, height: number, nose: Point) {
  const at = (u: number, v: number, z = 0): Point => ({ x: nose.x + u - v, y: nose.y + Math.floor((u + v) / 2) - z })
  function put(context: Context, sprite: Sprite, u: number, v: number, z = 0) {
    const { x, y } = at(u, v, z)
    drawSprite(context, sprite, x, y, 0)
  }
  function shadow(context: Context, u: number, v: number, w: number, depth: number) {
    const { x, y } = at(u, v)
    context.save()
    context.translate(x, y)
    top(context, 0, 0, 0, w, depth, apron.shadow)
    context.restore()
  }

  const stars = Array.from({ length: Math.ceil((width * height) / 420) }, (_, i) => ({
    x: Math.floor(scatter(i, 1) * width),
    y: Math.floor(scatter(i, 2) * height),
    bright: i % 4 === 0,
    phase: Math.floor(scatter(i, 3) * 9),
  }))

  const land = layer(width, height)
  put(land, city, LAND.u - 30, LAND.v - 14)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const across = (x + 0.5 - nose.x) / 2
      const down = y + 0.5 - nose.y
      const color = groundColor(down + across, down - across, (x + y) % 2 === 0)
      if (color) rect(land, x, y, 1, 1, color)
    }
  }
  put(land, terminal, FACADE - 64, TERMINAL_END)
  put(land, tower, -72, -70, ROOF)
  // The shadow of the plane, under its body and wings.
  shadow(land, 10, -6, 112, 22)
  for (let i = 0; i < 52; i++) {
    shadow(land, 56 + Math.floor(i * 0.45), 12 + i, 26 - Math.floor(i / 4), 2)
    shadow(land, 56 + Math.floor(i * 0.45), -8 - i, 26 - Math.floor(i / 4), 2)
  }

  const front = layer(width, height)
  put(front, mast, 92, -78)
  put(front, nightPlane, -NOSE.u, -NOSE.v)
  put(front, bridge, FACADE, 8)
  put(front, loader, 78, 22)
  put(front, truck, 10, 84)

  const runwayLights = Array.from({ length: 80 }, (_, i) => LAND.u + 12 + i * 16).flatMap((u, i) =>
    [RUNWAY.from, RUNWAY.to].map((v) => ({ ...at(u, v), i })),
  ).filter(({ x }) => x > at(FACADE, TERMINAL_END).x + 2)
  const doorX = at(FACADE, CART_V + 12).x
  const route = width - doorX + CART_LENGTH + 40

  return (context: Context, time: number) => {
    context.imageSmoothingEnabled = false
    rect(context, 0, 0, width, height, night.sky.shadow)
    for (const { x, y, bright, phase } of stars) {
      const dim = Math.floor(time / 350) % 9 === phase + 1
      rect(context, x, y, 1, 1, bright && !dim ? sky.day.highlight : dim ? night.sky.base : building.highlight)
      if (bright && !dim && phase < 2) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) rect(context, x + i, y + j, 1, 1, night.sky.highlight)
    }
    pixels(context, width - 40, 14, moon, { '#': glass.clear.highlight, s: glass.clear.base })
    // Another flight, far away.
    const far = { x: Math.floor((time * 0.012 + width * 0.55) % (width + 60)), y: 18 }
    rect(context, far.x, far.y, 2, 1, clothes.cream.highlight)
    if (time % 900 < 450) rect(context, far.x - 2, far.y, 1, 1, signal.red.base)

    context.drawImage(land.canvas, 0, 0)
    for (const { x, y, i } of runwayLights) light(context, x, y, signal.amber, Math.floor(time / 160) % 7 !== (i % 6) + 1)

    // The luggage cart comes out of the terminal and crosses behind the plane.
    const gone = Math.floor((time * 0.028 + 56) % route)
    context.save()
    context.beginPath()
    context.rect(doorX, 0, width, height)
    context.clip()
    // Two units at a time, so it stays on the pixel grid.
    put(context, cart, FACADE - CART_LENGTH + gone - (gone % 2), CART_V)
    context.restore()

    context.drawImage(front.canvas, 0, 0)

    const towerTop = at(-58, -56, ROOF + TOWER_HEIGHT)
    light(context, towerTop.x - 1, towerTop.y, signal.red, time % 1600 < 800)
    const beacon = at(70, 0, 30)
    light(context, beacon.x, beacon.y, signal.red, time % 1000 < 500)
    const strobe = time % 1200 < 120 || (time % 1200 > 240 && time % 1200 < 360)
    for (const [v, color] of [[56, signal.red], [-56, signal.green]] as const) {
      const tip = at(84, v, 18)
      light(context, tip.x, tip.y, strobe ? signal.blue : color, true)
    }

    const person = at(-4, 46)
    rect(context, person.x - 3, person.y - 1, 9, 2, dropShadow)
    const pose = [2, 1, 0, 1][Math.floor(time / 280) % 4]
    pixels(context, person.x - 4, person.y - 10, marshaller[pose], marshallerColors)
  }
}
