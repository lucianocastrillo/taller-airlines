import { dropShadow, outline, palette, type Ramp } from '../ui/palette.ts'
import type { AreaId } from '../engine/room.ts'
import { airlineGold, uniforms } from './uniforms.ts'
import { wardrobe, type Accessory, type Art, type Bottom, type Garment, type HairStyle, type Top } from './wardrobe.ts'

type Slot = keyof typeof wardrobe
// Ids come from saved data, so any string is accepted: an unknown or missing one draws the default.
// A uniform goes over the garments of the look.
export type AvatarLook = Partial<Record<Slot, string>> & { uniform?: AreaId }
export type Facing = 'NE' | 'NW' | 'SE' | 'SW'
export type Action = 'stand' | 'walk' | 'wave' | 'dance' | 'thumbs-up'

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
// (hands) or above the floor (feet). Hands can also go out, away from the side of the body.
type Reach = { ahead: number; up: number }
type ArmReach = Reach & { out?: number; hand?: Art }
// sway moves everything but the feet, ahead.
type Pose = { rise: number; sway?: number; nearArm: ArmReach; farArm: ArmReach; nearLeg: Reach; farLeg: Reach }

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

// Placed from the end of the arm.
const openHand: Art = { x: -1, y: -4, rows: ['#.#.#', '#.#.#', '#####', '####s', '.###.'] }
const fist: Art = { x: -1, y: -2, rows: ['.####', '##sss', '#####', '##sss'] }
const thumb: Art = { x: -1, y: -4, rows: ['.##..', '.##..', ...fist.rows] }

// The gestures reach out to the side, so the body never hides them from behind.
const waveOut = { ahead: 0, out: 8, up: 8, hand: openHand }
const waveMiddle = { ahead: 0, out: 7, up: 10, hand: openHand }
const waveIn = { ahead: 0, out: 5, up: 10, hand: openHand }
const halfRaised = { ahead: 0, out: 5, up: 0 }
const fistOut = { ahead: 0, out: 7, up: 3, hand: fist }
const thumbOut = { ahead: 0, out: 7, up: 3, hand: thumb }
const thumbHigh = { ahead: 0, out: 7, up: 5, hand: thumb }

const armHigh = { ahead: 0, out: 7, up: 10 }
// The far shoulder is higher on the screen. The hand clears the widest hair.
const farArmHigh = { ahead: 0, out: 8, up: 6 }
const armMiddle = { ahead: 0, out: 7, up: 3 }
const armLow = { ahead: 0, out: 4, up: -5 }
const kick = { ahead: 2, up: 3 }

const standing: Pose = { rise: 0, nearArm: down, farArm: down, nearLeg: planted, farLeg: planted }

// To add an action, add its poses: every garment follows them. One that plays once goes back to standing.
const actions: Record<Action, { frameMs: number; once?: boolean; poses: Pose[] }> = {
  stand: {
    frameMs: 1000,
    poses: [standing],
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
  wave: {
    frameMs: 120,
    once: true,
    poses: [halfRaised, waveOut, waveMiddle, waveIn, waveMiddle, waveOut, waveMiddle, waveIn, waveMiddle, halfRaised].map(
      (nearArm) => ({ ...standing, nearArm }),
    ),
  },
  'thumbs-up': {
    frameMs: 150,
    once: true,
    poses: [
      { ...standing, nearArm: halfRaised },
      { ...standing, nearArm: fistOut },
      { ...standing, rise: 1, nearArm: thumbHigh },
      ...Array<Pose>(5).fill({ ...standing, nearArm: thumbOut }),
      { ...standing, nearArm: halfRaised },
    ],
  },
  // From side to side with one arm up, then both arms up.
  dance: {
    frameMs: 160,
    poses: [
      { rise: 0, sway: -2, nearArm: armHigh, farArm: armLow, nearLeg: planted, farLeg: kick },
      { rise: 1, nearArm: armMiddle, farArm: armMiddle, nearLeg: planted, farLeg: planted },
      { rise: 0, sway: 2, nearArm: armLow, farArm: farArmHigh, nearLeg: kick, farLeg: planted },
      { rise: 1, nearArm: armLow, farArm: armLow, nearLeg: planted, farLeg: planted },
      { rise: 0, sway: -2, nearArm: armHigh, farArm: farArmHigh, nearLeg: planted, farLeg: planted },
      { rise: 1, nearArm: armHigh, farArm: armMiddle, nearLeg: kick, farLeg: planted },
      { rise: 0, sway: 2, nearArm: armHigh, farArm: farArmHigh, nearLeg: planted, farLeg: planted },
      { rise: 1, nearArm: armMiddle, farArm: farArmHigh, nearLeg: planted, farLeg: kick },
    ],
  },
}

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
// On the darkest skins a dark eye needs light beside it to be seen: w is the white of the eye.
const faceOnDark: Art = { ...face, rows: face.rows.map((row) => row.replaceAll('ooh', 'oow')) }
const darkSkins: Ramp[] = [palette.skin.cocoa, palette.skin.umber]
const backOfHead: Art = { x: 4, y: -24, rows: ['.ss', 's##', 's#s', '.ss'] }

const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]]

type Cell = { x: number; y: number; letter: string; color: Ramp }

function cellsOf({ x, y, rows }: Art, color: Ramp, accent = color, dx = 0, dy = 0): Cell[] {
  return rows.flatMap((row, j) =>
    [...row].flatMap((letter, i) =>
      letter === '.'
        ? []
        : [{ x: x + dx + i, y: y + dy + j, letter, color: letter === '+' ? accent : letter === '*' ? airlineGold : color }],
    ),
  )
}

// An arm or a leg: a thick line, with cloth up to a part of its length and skin after it.
function limb(x: number, y: number, toX: number, toY: number, width: number, cloth: Ramp, cover: number, skin: Ramp, cuff = cloth) {
  const cells = new Map<string, Cell>()
  const steps = Math.max(Math.abs(toX - x), Math.abs(toY - y))
  for (let step = 0; step <= steps; step++) {
    const part = step / steps
    const left = Math.round(x + (toX - x) * part)
    const top = Math.round(y + (toY - y) * part)
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < width; i++) {
        const key = `${left + i},${top + j}`
        if (!cells.has(key)) cells.set(key, { x: left + i, y: top + j, letter: '#', color: part < cover - 0.2 ? cloth : part < cover ? cuff : skin })
      }
    }
  }
  return [...cells.values()]
}

type Pixel = { x: number; y: number; color: string }

// Building a picture takes about half a millisecond, too long to repeat for every avatar on every screen frame.
const built = new Map<string, Pixel[]>()

// Whether a gesture that plays once has ended. time counts from the moment it starts.
export function isOver(action: Action, time: number) {
  const { frameMs, once, poses } = actions[action]
  return once === true && time >= frameMs * poses.length
}

// time is in milliseconds. For a gesture, it counts from the moment it starts.
export function avatarPixels(look: AvatarLook, facing: Facing, action: Action, time: number): Pixel[] {
  const { frameMs, poses } = actions[action]
  if (isOver(action, time)) return avatarPixels(look, facing, 'stand', time)
  const frame = Math.floor(time / frameMs) % poses.length
  const blinking = action === 'stand' && time % BLINK_EVERY_MS >= BLINK_EVERY_MS - BLINK_MS
  const slots = Object.keys(wardrobe) as Slot[]
  const key = JSON.stringify([slots.map((slot) => look[slot]), look.uniform, facing, action, frame, blinking])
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
  const { top, bottom, shoes, accessory } = {
    top: pick('top') as Top,
    bottom: pick('bottom') as Bottom,
    shoes: pick('shoes') as Garment,
    accessory: pick('accessory') as Accessory,
    ...(look.uniform && uniforms[look.uniform]),
  }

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
      else if (letter === 'w') tone = palette.clothes.cream.base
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
  const sway = pose.sway ?? 0

  function arm({ ahead, up, out = 0, hand }: ArmReach, x: number, y: number) {
    const shoulderX = x + sway
    const shoulderY = y + rise
    // The near side of the body goes down the screen and the far one up.
    const handX = shoulderX + ahead + (x < 0 ? -out : out)
    const handY = shoulderY + ahead * slope + (x < 0 === front ? out : -out) / 2 - up
    paint(limb(shoulderX, shoulderY, handX, handY, 3, top.sleeves ?? top.color, top.sleeve, skin, top.cuff), outline)
    if (hand) paint(cellsOf(hand, skin, skin, handX, Math.round(handY)), outline)
  }
  function leg({ ahead, up }: Reach, x: number, y: number) {
    const footX = x + ahead
    const footY = y + ahead * slope - up
    paint(limb(x + sway, -8, footX, footY - 3, 4, bottom.color, bottom.leg, skin), outline)
    paint(cellsOf(shoes[view], shoes.color, shoes.accent, footX + 2, footY))
  }
  function body(art: Art, color: Ramp, accent?: Ramp, edge?: string) {
    paint(cellsOf(art, color, accent, sway, rise), edge)
  }

  // The near side of the body is at the left facing south-east, and at the right facing north-east.
  if (front && hair.behind) body(hair.behind, hairColor)
  arm(pose.farArm, front ? 4 : -7, -15)
  leg(pose.farLeg, front ? 0 : -3, -1)
  leg(pose.nearLeg, front ? -3 : 0, 0)
  body(bottom[view], bottom.color, bottom.accent)
  body(top[view], top.color, top.accent, outline)
  const nearArm = () => arm(pose.nearArm, front ? -7 : 4, -14)
  const raised = pose.nearArm.up >= 0
  if (!raised) nearArm()
  if (accessory.layer === 'neck') body(accessory[view], accessory.color, accessory.accent, outline)
  body(head, skin, undefined, outline)
  const openEyes = darkSkins.includes(skin) ? faceOnDark : face
  body(front ? (blinking ? faceBlinking : openEyes) : backOfHead, skin, hairColor)
  if (accessory.layer === 'face') body(accessory[view], accessory.color, accessory.accent)

  const worn = accessory.layer ? [] : cellsOf(accessory[view], accessory.color, accessory.accent, sway, rise)
  const inside = new Set(worn.map(({ x, y }) => `${x},${y}`))
  const flat = (accessory.flattensHairAbove ?? -Infinity) + rise
  paint(cellsOf(hair[view], hairColor, hairColor, sway, rise).filter(({ x, y }) => y >= flat || inside.has(`${x},${y}`)))
  paint(worn)
  // In front of the hair and of what is on the head.
  if (raised) nearArm()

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
