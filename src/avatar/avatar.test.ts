import { expect, test } from 'vitest'
import { dropShadow, cssColors, palette } from '../ui/palette.ts'
import { avatarPixels, defaultLook, drawAvatar, walkStep, type Action, type AvatarLook, type Facing } from './avatar.ts'
import { CANVAS_SIZE, FEET } from './AvatarCanvas.tsx'
import { uniforms } from './uniforms.ts'
import { wardrobe } from './wardrobe.ts'

const facings: Facing[] = ['NE', 'NW', 'SE', 'SW']
const slots = Object.keys(wardrobe) as (keyof typeof wardrobe)[]
const ids = (slot: keyof typeof wardrobe) => Object.keys(wardrobe[slot])
const colors = new Set(Object.values(cssColors))
const blink = 3599

const gestures = { wave: 1200, dance: 1280, 'thumbs-up': 1350 }
const gestureNames = Object.keys(gestures) as (keyof typeof gestures)[]

const picture = (look: AvatarLook, facing: Facing = 'SE', action: Action = 'stand', time = 0) =>
  avatarPixels(look, facing, action, time).map(({ x, y, color }) => `${x},${y},${color}`).toSorted().join(' ')

// The first time of each different picture of a gesture.
function framesOf(name: keyof typeof gestures, facing: Facing) {
  const times = Array.from({ length: gestures[name] / 10 }, (_, i) => i * 10)
  return [...new Map(times.toReversed().map((time) => [picture({}, facing, name, time), time])).values()]
}

// Every moment that looks different: standing, blinking, the four walk frames and the gestures.
const moments: [Action, number][] = [
  ['stand', 0],
  ['stand', blink],
  ...[0, 1, 2, 3].map((frame): [Action, number] => ['walk', frame * walkStep.frameMs]),
  ...gestureNames.flatMap((name) => framesOf(name, 'SE').map((time): [Action, number] => [name, time])),
]

function record(look: AvatarLook, at: Parameters<typeof drawAvatar>[2]) {
  const rects: { color: string; box: number[] }[] = []
  const context = { fillStyle: '', fillRect: (...box: number[]) => rects.push({ color: context.fillStyle, box }) }
  drawAvatar(context as unknown as CanvasRenderingContext2D, look, at)
  return rects
}

// Parts that touch each other, in every combination, and every color.
const touching = [['hairStyle', 'accessory'], ['hairStyle', 'top'], ['top', 'accessory'], ['top', 'bottom'], ['bottom', 'shoes'], ['skin', 'hairColor']] as const
const looks: AvatarLook[] = touching.flatMap(([one, other]) =>
  ids(one).flatMap((id) => ids(other).map((otherId) => ({ [one]: id, [other]: otherId }))),
)
const uniformIds = Object.keys(uniforms) as (keyof typeof uniforms)[]
looks.push(...uniformIds.flatMap((uniform) => ids('hairStyle').map((hairStyle) => ({ uniform, hairStyle }))))

test('every combination of parts that touch is one piece, fits its canvas and uses only palette colors', () => {
  for (const look of looks) {
    for (const facing of facings) {
      for (const [action, time] of moments) {
        const name = JSON.stringify([look, facing, action, time])
        const pixels = avatarPixels(look, facing, action, time)
        const left = new Set(pixels.map(({ x, y }) => `${x},${y}`))
        const queue = [pixels[0]]
        left.delete(`${pixels[0].x},${pixels[0].y}`)
        for (const { x, y } of queue) {
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (left.delete(`${x + dx},${y + dy}`)) queue.push({ x: x + dx, y: y + dy, color: '' })
          }
        }
        expect(left.size, `${name} has loose pixels`).toBe(0)
        expect(pixels.filter(({ color }) => !colors.has(color)), name).toEqual([])
        const outside = pixels.filter(
          ({ x, y }) => x < -FEET.x || y < -FEET.y || x >= CANVAS_SIZE.width - FEET.x || y >= CANVAS_SIZE.height - FEET.y,
        )
        expect(outside, name).toEqual([])
      }
    }
  }
}, 30_000)

test('each choice has its own look', () => {
  for (const slot of slots) {
    const pictures = ids(slot).map((id) => picture({ ...defaultLook, [slot]: id }))
    expect(new Set(pictures).size, slot).toBe(pictures.length)
  }
})

test('the values the demo talents store are choices', () => {
  const stored = {
    skin: ['light', 'medium', 'tan', 'dark'],
    hairStyle: ['short', 'long', 'curly', 'bun', 'bald'],
    hairColor: ['black', 'brown', 'red', 'blonde', 'gray'],
    top: ['hoodie', 'shirt', 'blazer', 't-shirt'],
    bottom: ['jeans', 'chinos', 'skirt', 'shorts'],
    shoes: ['sneakers', 'loafers', 'boots', 'sandals'],
    accessory: ['none', 'glasses', 'headphones', 'scarf', 'cap'],
  }
  for (const slot of slots) {
    expect(ids(slot)).toEqual(expect.arrayContaining(stored[slot]))
    const fallback = picture({ ...defaultLook, [slot]: 'unknown' })
    for (const id of stored[slot].filter((id) => id !== defaultLook[slot])) {
      expect(picture({ ...defaultLook, [slot]: id }), id).not.toBe(fallback)
    }
  }
})

test('an unknown or missing choice draws the default', () => {
  const unknown = Object.fromEntries(slots.map((slot) => [slot, 'toString']))
  expect(picture(unknown)).toBe(picture(defaultLook))
  expect(picture({})).toBe(picture(defaultLook))
})

test('it blinks standing, only where the face shows', () => {
  for (const facing of facings) {
    const changes = picture({}, facing, 'stand', 0) !== picture({}, facing, 'stand', blink)
    expect(changes, facing).toBe(facing.startsWith('S'))
  }
})

test('the two darkest skins have light beside each eye', () => {
  const { base: light } = palette.clothes.cream
  // Nothing else in this look is that light at the height of the eyes.
  const lights = (skin: string, facing: Facing, time = 0) =>
    avatarPixels({ skin, hairStyle: 'bald' }, facing, 'stand', time).filter(({ y, color }) => y < -16 && color === light).length
  for (const skin of ids('skin')) {
    for (const facing of facings) {
      const dark = skin === 'dark' || skin === 'deep'
      expect(lights(skin, facing), `${skin} ${facing}`).toBe(dark && facing.startsWith('S') ? 4 : 0)
      expect(lights(skin, facing, blink), `${skin} ${facing}, blinking`).toBe(0)
    }
  }
})

test('the back shows no face, and is not the front mirrored', () => {
  const look = { hairStyle: 'bald' }
  const shape = (facing: Facing, mirror: boolean) =>
    new Set(avatarPixels(look, facing, 'stand', 0).map(({ x, y }) => `${mirror ? -1 - x : x},${y}`))
  expect(shape('SW', true)).toEqual(shape('SE', false))
  expect(shape('NW', true)).toEqual(shape('NE', false))
  expect(shape('NE', false)).not.toEqual(shape('SE', false))
  expect(shape('NE', false)).not.toEqual(shape('SE', true))
})

test('wave and thumbs up play once and return to standing, and dance repeats', () => {
  for (const facing of facings) {
    for (const name of gestureNames) {
      const length = gestures[name]
      expect(framesOf(name, facing).length, `${name} ${facing}`).toBeGreaterThanOrEqual(name === 'dance' ? 8 : 4)
      const after = name === 'dance' ? picture({}, facing, 'dance', 0) : picture({}, facing, 'stand', 0)
      expect(picture({}, facing, name, length), `${name} ${facing}`).toBe(after)
      expect(picture({}, facing, name, length - 10), `${name} ${facing}`).not.toBe(after)
    }
  }
})

test('the hand of a gesture shows beside the body in the four facings', () => {
  const skinColors = Object.values(palette.skin.peach)
  for (const facing of facings) {
    for (const name of ['wave', 'thumbs-up'] as const) {
      const side = facing === 'SE' || facing === 'NW' ? -1 : 1
      const hand = avatarPixels({}, facing, name, 320).filter(({ x, color }) => x * side > 11 && skinColors.includes(color))
      expect(hand.length, `${name} ${facing}`).toBeGreaterThanOrEqual(8)
    }
  }
})

test('each area has its own uniform, over the garments of the look and outside the talent choices', () => {
  expect(uniformIds.toSorted()).toEqual(['cargo', 'check-in', 'cockpit', 'galley', 'gate', 'security'])
  expect(slots).not.toContain('uniform')
  for (const facing of facings) {
    const pictures = uniformIds.map((uniform) => picture({ uniform }, facing))
    expect(new Set([picture({}, facing), ...pictures]).size, facing).toBe(7)
  }
  for (const uniform of uniformIds) {
    expect(picture({ uniform, top: 'hoodie', bottom: 'shorts', shoes: 'boots' })).toBe(picture({ uniform }))
  }
})

test('a planted foot stays in place while the avatar walks', () => {
  // Nothing else below the knee has the colors of these shoes.
  const look = { bottom: 'jeans', shoes: 'sneakers' }
  const shoeColors = [palette.shoes.brick, palette.shoes.cream].flatMap((ramp) => Object.values(ramp))
  const feet = (facing: Facing, frame: number) => {
    const [dx, dy] = [facing.endsWith('E') ? 1 : -1, facing.startsWith('S') ? 1 : -1]
    return new Set(
      avatarPixels(look, facing, 'walk', frame * walkStep.frameMs)
        .filter(({ color, y }) => y > -7 && shoeColors.includes(color))
        .map(({ x, y, color }) => `${x + dx * walkStep.x * frame},${y + dy * walkStep.y * frame},${color}`),
    )
  }
  for (const facing of facings) {
    // The near foot is down from frame 0 to 2. The far one, from 2 to 4, is half hidden in one of the steps.
    for (const frame of [0, 1, facing.startsWith('S') ? 2 : 3]) {
      const next = feet(facing, frame + 1)
      const still = [...feet(facing, frame)].filter((pixel) => next.has(pixel))
      expect(still.length, `${facing} ${frame}`).toBeGreaterThanOrEqual(8)
    }
  }
})

test('it is drawn in whole pixels of the given scale, with one shadow', () => {
  const rects = record({}, { x: 100.4, y: 80.6, scale: 3, facing: 'SE', action: 'walk', time: 0 })
  for (const { box } of rects) {
    expect(box.every(Number.isInteger)).toBe(true)
    expect([(box[0] - 100) % 3, (box[1] - 81) % 3, box[2] % 3, box[3]].map(Math.abs)).toEqual([0, 0, 0, 3])
  }
  const shadowRows = rects.filter(({ color }) => color === dropShadow).map(({ box }) => box[1])
  expect(shadowRows.length).toBeGreaterThan(0)
  expect(new Set(shadowRows).size).toBe(shadowRows.length)
})
