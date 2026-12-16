import { dropShadow, outline, type Ramp } from '../ui/palette.ts'
import { wardrobe, type Accessory, type Art, type Bottom, type Garment, type HairStyle, type Top } from './wardrobe.ts'

type Slot = keyof typeof wardrobe
// Ids come from saved data, so any string is accepted: an unknown or missing one draws the default.
export type AvatarLook = Partial<Record<Slot, string>>
export type Facing = 'NE' | 'NW' | 'SE' | 'SW'
export type Action = keyof typeof actions

export const defaultLook = {
  skin: 'medium',
  hairStyle: 'short',
  hairColor: 'brown',
  top: 'sweater',
  bottom: 'jeans',
  shoes: 'sneakers',
  accessory: 'none',
} satisfies { [S in Slot]: keyof (typeof wardrobe)[S] }

// Where a hand or a foot is, in art pixels: ahead of the body, and above the hip or shoulder it hangs from
// (hands) or above the floor (feet).
type Reach = { ahead: number; up: number }
type Pose = { rise: number; nearArm: Reach; farArm: Reach; nearLeg: Reach; farLeg: Reach }

const down = { ahead: 0, up: -6 }
const planted = { ahead: 0, up: 0 }

// A foot on the floor goes back by this much each walk frame. Move the avatar as much forward and its
// feet stay in place: x by 4 and y by 2 art pixels every frameMs.
export const walkStep = { x: 4, y: 2, frameMs: 120 }

const ahead = { ahead: walkStep.x, up: 0 }
const behind = { ahead: -walkStep.x, up: 0 }
const lifted = { ahead: 0, up: 2 }
const armAhead = { ahead: 3, up: -5 }
const armBehind = { ahead: -3, up: -5 }

// To add an action, add its poses: every garment follows them.
const actions = {
  stand: {
    frameMs: 1000,
    poses: [{ rise: 0, nearArm: down, farArm: down, nearLeg: planted, farLeg: planted }],
  },
  walk: {
    frameMs: walkStep.frameMs,
    poses: [
      { rise: 0, nearArm: armBehind, farArm: armAhead, nearLeg: ahead, farLeg: behind },
      { rise: 1, nearArm: down, farArm: down, nearLeg: planted, farLeg: lifted },
      { rise: 0, nearArm: armAhead, farArm: armBehind, nearLeg: behind, farLeg: ahead },
      { rise: 1, nearArm: down, farArm: down, nearLeg: lifted, farLeg: planted },
    ],
  },
} satisfies Record<string, { frameMs: number; poses: Pose[] }>

const BLINK_EVERY_MS = 3600
const BLINK_MS = 150

const head: Art = {
  x: -8,
  y: -31,
  rows: [
    '....########....',
    '..############..',
    '.##############.',
    '.##############.',
    ...Array<string>(8).fill('################'),
    '.##############.',
    '..############..',
    '....########....',
  ],
}
// On the head: + is the color of the hair.
const face: Art = {
  x: -6,
  y: -26,
  rows: [
    '....++....++',
    '............',
    '....oo....oo',
    '.ss.ooh...ooh',
    's##.ooh...ooh',
    's#s.hh..s.hh',
    '.ss.........',
    '.......sss..',
  ],
}
const faceBlinking: Art = {
  ...face,
  rows: face.rows.map((row, y) => (y === 2 || y === 3 ? row.replaceAll(/[ho]/g, '.') : row)),
}
const backOfHead: Art = { x: 4, y: -24, rows: ['.ss', 's##', 's#s', '.ss'] }

const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]]

type Cell = { x: number; y: number; letter: string; color: Ramp }

function cellsOf({ x, y, rows }: Art, color: Ramp, accent = color, dx = 0, dy = 0): Cell[] {
  return rows.flatMap((row, j) =>
    [...row].flatMap((letter, i) =>
      letter === '.' ? [] : [{ x: x + dx + i, y: y + dy + j, letter, color: letter === '+' ? accent : color }],
    ),
  )
}

// An arm or a leg: a thick line, with cloth up to a part of its length and skin after it.
function limb(x: number, y: number, toX: number, toY: number, width: number, cloth: Ramp, cover: number, skin: Ramp) {
  const cells = new Map<string, Cell>()
  const steps = Math.max(Math.abs(toX - x), Math.abs(toY - y))
  for (let step = 0; step <= steps; step++) {
    const part = step / steps
    const left = Math.round(x + (toX - x) * part)
    const top = Math.round(y + (toY - y) * part)
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < width; i++) {
        const key = `${left + i},${top + j}`
        if (!cells.has(key)) cells.set(key, { x: left + i, y: top + j, letter: '#', color: part < cover ? cloth : skin })
      }
    }
  }
  return [...cells.values()]
}

type Pixel = { x: number; y: number; color: string }

// Building a picture takes about half a millisecond, too long to repeat for every avatar on every screen frame.
const built = new Map<string, Pixel[]>()

export function avatarPixels(look: AvatarLook, facing: Facing, action: Action, time: number) {
  const { frameMs, poses } = actions[action]
  const frame = Math.floor(time / frameMs) % poses.length
  const blinking = action === 'stand' && time % BLINK_EVERY_MS >= BLINK_EVERY_MS - BLINK_MS
  const slots = Object.keys(wardrobe) as Slot[]
  const key = JSON.stringify([slots.map((slot) => look[slot]), facing, action, frame, blinking])
  let pixels = built.get(key)
  if (!pixels) {
    pixels = build(look, facing, poses[frame], blinking)
    built.set(key, pixels)
  }
  return pixels
}

function build(look: AvatarLook, facing: Facing, pose: Pose, blinking: boolean) {
  const pick = (slot: Slot) => {
    const choices: Record<string, unknown> = wardrobe[slot]
    const id = look[slot]
    return choices[id !== undefined && Object.hasOwn(choices, id) ? id : defaultLook[slot]]
  }
  const skin = pick('skin') as Ramp
  const hairColor = pick('hairColor') as Ramp
  const hair = pick('hairStyle') as HairStyle
  const top = pick('top') as Top
  const bottom = pick('bottom') as Bottom
  const shoes = pick('shoes') as Garment
  const accessory = pick('accessory') as Accessory

  const front = facing === 'SE' || facing === 'SW'
  const west = facing === 'SW' || facing === 'NW'
  const view = front ? 'front' : 'back'

  const pixels = new Map<string, Pixel>()

  // Paints one part over the ones before it, with a dark line where it meets them.
  function paint(cells: Cell[], edge?: string) {
    const placed = west ? cells.map((cell) => ({ ...cell, x: -1 - cell.x })) : cells
    const part = new Map(placed.map((cell) => [`${cell.x},${cell.y}`, cell]))
    const wide = new Set(cells.map((cell) => cell.x)).size >= 8
    for (const [key, { x, y, letter, color }] of part) {
      const has = (dx: number, dy: number) => part.has(`${x + dx},${y + dy}`)
      let tone = color.base
      if (letter === 'o') tone = outline
      else if (letter === 's') tone = color.shadow
      else if (letter === 'h') tone = color.highlight
      else if (!has(1, 0) || !has(0, 1) || (wide && !has(2, 0))) tone = color.shadow
      else if (wide && (!has(0, -1) || !has(-1, 0)) && x < 2) tone = color.highlight
      pixels.set(key, { x, y, color: tone })
      if (edge) {
        for (const [dx, dy] of sides) {
          const beside = `${x + dx},${y + dy}`
          if (!part.has(beside) && pixels.has(beside)) pixels.set(beside, { x: x + dx, y: y + dy, color: edge })
        }
      }
    }
  }

  // Forward goes down the screen in the front views and up in the back ones.
  const slope = front ? 0.5 : -0.5
  const rise = -pose.rise

  function arm({ ahead, up }: Reach, x: number, y: number) {
    const shoulderY = y + rise
    paint(limb(x, shoulderY, x + ahead, shoulderY + ahead * slope - up, 3, top.color, top.sleeve, skin), outline)
  }
  function leg({ ahead, up }: Reach, x: number, y: number) {
    const footX = x + ahead
    const footY = y + ahead * slope - up
    paint(limb(x, -8, footX, footY - 3, 4, bottom.color, bottom.leg, skin), outline)
    paint(cellsOf(shoes[view], shoes.color, shoes.accent, footX + 2, footY))
  }
  function body(art: Art, color: Ramp, accent?: Ramp, edge?: string) {
    paint(cellsOf(art, color, accent, 0, rise), edge)
  }

  // The near side of the body is at the left facing south-east, and at the right facing north-east.
  if (front && hair.behind) body(hair.behind, hairColor)
  arm(pose.farArm, front ? 4 : -7, -15)
  leg(pose.farLeg, front ? 0 : -3, -1)
  leg(pose.nearLeg, front ? -3 : 0, 0)
  body(bottom[view], bottom.color, bottom.accent)
  body(top[view], top.color, top.accent, outline)
  arm(pose.nearArm, front ? -7 : 4, -14)
  if (accessory.layer === 'neck') body(accessory[view], accessory.color, accessory.accent, outline)
  body(head, skin, undefined, outline)
  body(front ? (blinking ? faceBlinking : face) : backOfHead, skin, hairColor)
  if (accessory.layer === 'face') body(accessory[view], accessory.color, accessory.accent)

  const worn = accessory.layer ? [] : cellsOf(accessory[view], accessory.color, accessory.accent, 0, rise)
  const inside = new Set(worn.map(({ x, y }) => `${x},${y}`))
  const flat = (accessory.flattensHairAbove ?? -Infinity) + rise
  paint(cellsOf(hair[view], hairColor, hairColor, 0, rise).filter(({ x, y }) => y >= flat || inside.has(`${x},${y}`)))
  paint(worn)

  for (const { x, y } of [...pixels.values()]) {
    for (const [dx, dy] of sides) {
      const key = `${x + dx},${y + dy}`
      if (!pixels.has(key)) pixels.set(key, { x: x + dx, y: y + dy, color: outline })
    }
  }
  return [...pixels.values()]
}

// Half the width of each row of the shadow, from the top.
const SHADOW_ROWS = [5, 8, 9, 9, 8, 5]

/**
 * Draws the avatar with the point between its feet at x, y, in canvas pixels. It includes its drop shadow:
 * whoever places it must not add another. scale is a whole number. time is in milliseconds; give each
 * avatar its own offset so that they do not all blink together.
 */
export function drawAvatar(
  context: CanvasRenderingContext2D,
  look: AvatarLook,
  { x, y, scale, facing, action, time }: { x: number; y: number; scale: number; facing: Facing; action: Action; time: number },
) {
  const left = Math.round(x)
  const floor = Math.round(y)
  context.fillStyle = dropShadow
  SHADOW_ROWS.forEach((half, row) => {
    context.fillRect(left + (2 - half) * scale, floor + (row - 3) * scale, 2 * half * scale, scale)
  })
  for (const pixel of avatarPixels(look, facing, action, time)) {
    context.fillStyle = pixel.color
    context.fillRect(left + pixel.x * scale, floor + pixel.y * scale, scale, scale)
  }
}
