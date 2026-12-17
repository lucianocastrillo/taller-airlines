import { cloud, plane, planeColors } from '../../art/pictures/aircraft.ts'
import { drawAvatar, type AvatarLook } from '../../avatar/avatar.ts'
import { outline, palette } from '../../ui/palette.ts'

const { clothes, floor, glass, metal, signal, sky, upholstery, wall } = palette

// The least art pixels a scene needs to show everything.
export const MIN_SIZE = { width: 180, height: 170 }

// When each scene starts, in milliseconds, in the order they play.
export const scenes = [
  { name: 'seatbelt', start: 0 },
  { name: 'liftoff', start: 3000 },
  { name: 'clouds', start: 7500 },
  { name: 'welcome', start: 11500 },
] as const
export const TOTAL_MS = 15000

const SIGN_ON_MS = 800
const ROTATE_MS = 2200

export const cues = [
  { at: SIGN_ON_MS, sound: 'ding' },
  { at: scenes[1].start, sound: 'engine' },
  { at: scenes[3].start, sound: 'fanfare' },
] as const

export function sceneAt(time: number) {
  return scenes.findLast(({ start }) => start <= time)!
}

// The moment of each scene that tells it without movement.
const stillMoments = { seatbelt: SIGN_ON_MS, liftoff: ROTATE_MS + 1000, clouds: 0, welcome: 0 }

type Context = CanvasRenderingContext2D

// Fills the canvas, of width x height art pixels, with the scene of that time. Still is for reduced motion.
// The others are in the cabin too, as many as fit.
export function drawScene(context: Context, width: number, height: number, time: number, look: AvatarLook, still: boolean, others: AvatarLook[] = []) {
  const { name, start } = sceneAt(time)
  const sceneTime = still ? stillMoments[name] : time - start
  if (name === 'seatbelt') drawSeatbelt(context, width, height, sceneTime)
  else if (name === 'liftoff') drawLiftoff(context, width, height, sceneTime)
  else {
    drawCabin(context, width, height, sceneTime, [look, ...others], name === 'welcome' && !still)
    if (name === 'welcome' && !still) drawConfetti(context, width, height, sceneTime)
  }
}

function rect(context: Context, x: number, y: number, width: number, height: number, color: string) {
  context.fillStyle = color
  context.fillRect(x, y, width, height)
}

// Rows of characters at twice their size. With climb, each column is higher than the one at its left, so it points up.
function picture(context: Context, x: number, y: number, rows: string[], colors: Record<string, string>, climb = 0) {
  rows.forEach((row, j) =>
    [...row].forEach((key, i) => {
      if (colors[key]) rect(context, x + i * 2, y + j * 2 - Math.round(i * climb) * 2, 2, 2, colors[key])
    }),
  )
}

function outlined(context: Context, x: number, y: number, rows: string[], colors: Record<string, string>, climb = 0) {
  const dark = Object.fromEntries(Object.keys(colors).map((key) => [key, outline]))
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) picture(context, x + dx, y + dy, rows, dark, climb)
  picture(context, x, y, rows, colors, climb)
}

// The two ends of a belt, one with the buckle.
const belt = [
  '####............................####',
  '######........................######',
  '.#######....................#######.',
  '...#######...bbbbbbbbbb...#######...',
  '.....#######.bb......bb.#######.....',
  '.......#####.bb.####.bb.#####.......',
  '.........###.bb.####.bb.###.........',
  '.............bb......bb.............',
  '.............bbbbbbbbbb.............',
]

// The panel over the seats, with the sign.
function drawSeatbelt(context: Context, width: number, height: number, time: number) {
  const x = Math.floor(width / 2)
  const y = Math.floor(height / 2) - 14
  rect(context, 0, 0, width, height, wall.frost.base)
  rect(context, 0, y - 44, width, 2, wall.frost.shadow)
  rect(context, 0, y + 42, width, 2, wall.frost.shadow)
  rect(context, 0, y + 44, width, 2, wall.frost.highlight)
  // Air vents at both sides.
  for (const side of [-72, 72]) {
    rect(context, x + side - 9, y - 9, 18, 18, outline)
    rect(context, x + side - 8, y - 8, 16, 16, metal.steel.base)
    rect(context, x + side - 8, y - 8, 16, 1, metal.steel.highlight)
    for (const slit of [-5, -1, 3]) rect(context, x + side - 5, y + slit, 10, 2, metal.iron.shadow)
  }
  rect(context, x - 49, y - 25, 98, 50, outline)
  rect(context, x - 48, y - 24, 96, 48, metal.iron.base)
  rect(context, x - 48, y - 24, 96, 1, metal.iron.highlight)
  rect(context, x - 44, y - 20, 88, 40, metal.iron.shadow)
  const on = time >= SIGN_ON_MS
  picture(context, x - 36, y - 9, belt, {
    '#': on ? signal.amber.base : metal.iron.base,
    b: on ? signal.amber.highlight : metal.iron.base,
  })
}

const CLOUD_WIDTH = 32

// Clouds that go by to the left and come back on the right. Each one is [start, y, art pixels per second].
function drawClouds(context: Context, width: number, time: number, clouds: number[][]) {
  for (const [start, y, speed] of clouds) {
    const loop = width + CLOUD_WIDTH
    const gone = Math.floor(start + (time * speed) / 1000) % loop
    picture(context, width - gone, y, cloud, { w: clothes.cream.highlight, s: sky.day.highlight })
  }
}

const { k: _wheels, ...withoutWheels } = planeColors

// The plane speeds up along the runway, points up and leaves the ground.
function drawLiftoff(context: Context, width: number, height: number, time: number) {
  const horizon = Math.floor(height * 0.6)
  rect(context, 0, 0, width, horizon, sky.day.base)
  rect(context, 0, horizon - 8, width, 8, sky.day.highlight)
  for (let x = 0; x < width; x += 2) rect(context, x, horizon - 9, 1, 1, sky.day.highlight)
  drawClouds(context, width, time, [
    [20, Math.floor(horizon * 0.2), 12],
    [110, Math.floor(horizon * 0.45), 18],
    [170, Math.floor(horizon * 0.1), 15],
  ])
  rect(context, 0, horizon, width, height - horizon, floor.stone.shadow)
  rect(context, 0, horizon, width, 6, clothes.moss.base)
  rect(context, 0, horizon, width, 1, clothes.moss.highlight)
  rect(context, 0, horizon + 36, width, height - horizon - 36, clothes.moss.base)
  rect(context, 0, horizon + 36, width, 1, clothes.moss.highlight)
  // How far the ground has gone by, in art pixels.
  const gone = Math.floor((time * time) / 14000)
  for (let x = -(gone % 24); x < width; x += 24) rect(context, x, horizon + 25, 12, 2, floor.stone.highlight)
  for (let x = -(gone % 40); x < width; x += 40) {
    for (const y of [horizon + 8, horizon + 32]) {
      rect(context, x, y, 2, 2, signal.amber.base)
      rect(context, x, y, 1, 1, signal.amber.highlight)
    }
  }
  const air = Math.max(0, time - ROTATE_MS) / 1000
  const climb = Math.min(air * 0.5, 0.3)
  const x = Math.floor(width * 0.08 + (time / 4500) * width * 0.35 + air * air * 20)
  const y = Math.floor(horizon - 18 - air * air * height * 0.16)
  // The wheels go in soon after leaving the ground.
  outlined(context, x, y, plane, air < 1.2 ? planeColors : withoutWheels, climb)
}

// From one window, or one seat, to the next.
const PITCH = 56
const WINDOW = { width: 34, height: 44 }

// Half of what the back of a seat takes.
const HALF_SEAT = 25

// The talent in their seat and the others around, with the windows behind and the backs of the next row in front.
function drawCabin(context: Context, width: number, height: number, time: number, looks: AvatarLook[], dancing: boolean) {
  const center = Math.floor(width / 2)
  const middle = Math.floor(height / 2)
  const top = middle - 58
  // The sky goes all along, and the wall covers what is between the windows.
  rect(context, 0, top, width, WINDOW.height, sky.day.base)
  drawClouds(context, width, time, [
    [10, top + 2, 260],
    [70, top + 26, 420],
    [130, top + 13, 340],
    [190, top + 32, 480],
    [240, top + 6, 300],
    [40, top + 20, 390],
    [160, top + 4, 450],
    [280, top + 28, 360],
  ])
  rect(context, 0, 0, width, top, wall.frost.base)
  rect(context, 0, top + WINDOW.height, width, height - top - WINDOW.height, wall.frost.base)
  rect(context, 0, top - 14, width, 2, wall.frost.shadow)
  const half = PITCH / 2
  // Enough to each side for any width, with the talent between two windows.
  const count = Math.ceil(center / PITCH) + 1
  for (let i = -count; i < count; i++) {
    const x = center + i * PITCH + half - WINDOW.width / 2
    const { width: w, height: h } = WINDOW
    rect(context, x + w, top, PITCH - w, h, wall.frost.base)
    for (const [cornerX, cornerY] of [[x, top], [x + w - 2, top], [x, top + h - 2], [x + w - 2, top + h - 2]]) {
      rect(context, cornerX, cornerY, 2, 2, outline)
    }
    rect(context, x - 1, top, 1, h, outline)
    rect(context, x + w, top, 1, h, outline)
    rect(context, x, top - 1, w, 1, outline)
    rect(context, x, top + h, w, 1, outline)
    rect(context, x - 2, top - 2, 1, h + 4, wall.frost.shadow)
    rect(context, x - 2, top - 2, w + 4, 1, wall.frost.shadow)
    rect(context, x + w + 1, top - 2, 1, h + 4, wall.frost.highlight)
    rect(context, x - 2, top + h + 1, w + 4, 1, wall.frost.highlight)
    // The shade, half way up into the wall.
    rect(context, x + 2, top, w - 4, 4, glass.clear.highlight)
    rect(context, x + 2, top + 4, w - 4, 1, glass.clear.shadow)
  }
  for (let i = -count; i <= count; i++) drawSeat(context, center + i * PITCH, middle - 4, height)
  looks.forEach((look, i) => {
    // The seat at the right, the one at the left, the next at the right...
    const away = Math.ceil(i / 2) * PITCH
    if (away && away + HALF_SEAT > center) return
    drawAvatar(context, look, { x: center + (i % 2 ? away : -away), y: middle + 52, scale: 2, facing: 'SE', action: dancing ? 'dance' : 'stand', time })
  })
  for (let i = -count; i <= count; i++) drawSeat(context, center + i * PITCH, middle + 28, height)
}

// The back of a seat, from its top to the bottom of the screen.
function drawSeat(context: Context, x: number, y: number, height: number) {
  rect(context, x - HALF_SEAT, y + 1, 2 * HALF_SEAT, height, outline)
  rect(context, x - 23, y - 1, 46, 2, outline)
  rect(context, x - 24, y + 2, 48, height, upholstery.slate.base)
  rect(context, x - 22, y, 44, 2, upholstery.slate.highlight)
  rect(context, x - 24, y + 2, 1, height, upholstery.slate.highlight)
  rect(context, x + 22, y + 2, 2, height, upholstery.slate.shadow)
  // The cloth for the head.
  rect(context, x - 14, y, 28, 9, clothes.cream.base)
  rect(context, x - 14, y + 8, 28, 1, clothes.cream.shadow)
}

const CONFETTI = 160
const confettiColors = [clothes.coral, clothes.gold, clothes.moss, clothes.azure, clothes.plum, clothes.rose]

// Falls from above the screen, again and again.
function drawConfetti(context: Context, width: number, height: number, time: number) {
  for (let i = 0; i < CONFETTI; i++) {
    const loop = height + 60
    // Multiplying by primes scatters the pieces without a list of positions.
    const fallen = (time * (50 + ((i * 17) % 40))) / 1000 - ((i * 37) % loop)
    if (fallen < 0) continue
    const turned = Math.floor(time / 150 + i) % 2
    const { base, shadow } = confettiColors[i % confettiColors.length]
    const x = ((i * 71) % width) + (Math.floor(time / 300 + i) % 2)
    rect(context, x, Math.floor(fallen % loop) - 4, turned ? 2 : 4, turned ? 4 : 2, turned ? shadow : base)
  }
}
