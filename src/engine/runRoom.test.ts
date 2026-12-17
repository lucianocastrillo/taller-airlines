import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { Person } from '../live/people.ts'
import { toPixels, type View } from './iso.ts'
import type { Room, Tile } from './room.ts'
import { runRoom } from './runRoom.ts'
import { createWalker, TILE_MS } from './walker.ts'

const draw = vi.hoisted(() => vi.fn())
const getPhase = vi.hoisted(() => vi.fn())
vi.mock('./travel.ts', () => ({ getPhase }))
vi.mock('./drawRoom.ts', () => ({ createRoomDrawer: () => draw }))

// Only its shape: nothing of it is drawn here.
const sample: Room = {
  id: 'test',
  floor: {
    tiles: [
      'xxx.xxxxxx',
      '..........',
      'x....xx...',
      'x......x..',
      'x.........',
      'x..xxx....',
      '........x.',
      '..........',
      '.x...xx.x.',
      'xx....x...',
    ],
    draw() {},
  },
  walls: { sprite: { size: [10, 10], height: 68, draw() {} }, alongX: [], alongY: [] },
  furniture: [],
  decor: [],
  entry: { x: 9, y: 7 },
  doors: [{ x: 0, y: 6, to: 'security', facing: 'SE' }],
  crew: { x: 4, y: 4, facing: 'SW', id: 'test-crew' },
}
const start = { x: 4, y: 6 }
let player: ReturnType<typeof createPlayer>
let place = { left: 0, top: 0, width: 0, height: 0 }
let people: Person[] = []
let requests: ((time: number) => void)[] = []
const canvas = {
  width: 300,
  height: 150,
  style: {} as Record<string, string>,
  parentElement: {
    getBoundingClientRect: () => place,
    addEventListener: (type: string, listener: (event: object) => void) => (send[type] = listener),
    removeEventListener: vi.fn(),
  },
  getContext: () => ({}),
  getBoundingClientRect: () => ({ left: place.left + parseFloat(canvas.style.left), top: place.top + parseFloat(canvas.style.top) }),
  addEventListener: (type: string, listener: (event: object) => void) => (send[type] = listener),
  removeEventListener: vi.fn(),
}
const crewButton = { style: {} as Record<string, string> }
let playerName: ReturnType<typeof createBubble>
const send: Record<string, (event: object) => void> = {}
const motion = { matches: false }

beforeEach(() => {
  requests = []
  people = []
  player = createPlayer()
  playerName = createBubble(60, 16)
  draw.mockClear()
  motion.matches = false
  getPhase.mockReturnValue(null)
  vi.stubGlobal('window', { devicePixelRatio: 1, matchMedia: () => motion })
  vi.stubGlobal('requestAnimationFrame', (callback: (time: number) => void) => requests.push(callback))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})
afterEach(() => vi.unstubAllGlobals())

function nextFrame(time: number) {
  requests.pop()!(time)
  const [, view, , marks, drawnTime] = draw.mock.lastCall!
  return { view: view as View, marks, time: drawnTime as number }
}

function createPlayer() {
  return Object.assign(createWalker(sample, start), { draw() {} })
}

function run(signs: object[] = [], bubbles: object[] = [], room = sample) {
  return runRoom(
    canvas as unknown as HTMLCanvasElement,
    room,
    player,
    [],
    signs as HTMLElement[],
    crewButton as unknown as HTMLElement,
    playerName as unknown as HTMLElement,
    { children: bubbles } as unknown as HTMLElement,
    () => people,
  )
}

// The middle of a tile, in CSS pixels of the window.
function pointOf(tile: Tile, view: View) {
  const { x, y } = toPixels(tile)
  return { clientX: place.left + (view.x + x) * view.scale, clientY: place.top + (view.y + y + 8) * view.scale }
}

test.each([1, 1.25, 1.5, 2, 3])('at a density of %s, art pixels are whole device pixels and fill the place', (density) => {
  place = { left: 8.3, top: 74.13, width: 803.7, height: 501.2 }
  window.devicePixelRatio = density
  run()
  nextFrame(0)

  const { left, top } = canvas.getBoundingClientRect()
  const right = left + parseFloat(canvas.style.width)
  const bottom = top + parseFloat(canvas.style.height)
  for (const edge of [left, top, right, bottom]) expect(edge * density).toBeCloseTo(Math.round(edge * density))
  expect((right - left) * density / canvas.width).toBeCloseTo(Math.round(2 * density))
  expect(left).toBeLessThanOrEqual(place.left)
  expect(top).toBeLessThanOrEqual(place.top)
  expect(right).toBeGreaterThanOrEqual(place.left + place.width)
  expect(bottom).toBeGreaterThanOrEqual(place.top + place.height)
})

test('after turning the device, the next frame fits the new size and a click still finds its tile', () => {
  run()
  for (const size of [{ width: 360, height: 520 }, { width: 780, height: 300 }]) {
    place = { left: 8, top: 70, ...size }
    const { view } = nextFrame(0)
    const point = pointOf(player, view)
    const [x, y] = [point.clientX - place.left, point.clientY - place.top]
    expect(x > 0 && x < size.width && y > 0 && y < size.height).toBe(true)
    const next = { x: player.x, y: player.y + 1 }
    send.click(pointOf(next, view))
    expect(nextFrame(0).marks.destination).toEqual(next)
    // Outside the floor there is no tile, so the walk goes on.
    send.click({ ...point, clientX: place.left + (view.x - 170) * view.scale })
    expect(nextFrame(0).marks).toEqual({ pointed: null, destination: next, refused: null })
    while (player.destination) player.advance(100)
  }
})

test('time only advances with the frames the browser gives, and stands still with reduced motion', () => {
  const stop = run()
  expect(nextFrame(1000).time).toBe(1000)
  // A hidden tab gets no frames: exactly one request is waiting, and nothing is drawn until it is answered.
  expect(requests).toHaveLength(1)
  expect(draw).toHaveBeenCalledTimes(1)
  motion.matches = true
  expect(nextFrame(2000).time).toBe(0)
  motion.matches = false
  expect(nextFrame(3000).time).toBe(3000)
  stop()
  expect(cancelAnimationFrame).toHaveBeenCalledOnce()
})

test('a click walks there at the pace of the frames, and a hidden tab does not make it jump', () => {
  run()
  const { view } = nextFrame(1000)
  send.click(pointOf({ x: 6, y: 6 }, view))
  nextFrame(1016)
  expect(player.x).toBeCloseTo(4 + 16 / TILE_MS)
  nextFrame(60_000)
  expect(player.x).toBeLessThan(4.5)
  for (let time = 60_000; player.destination; time += 16) nextFrame(time)
  expect(player).toMatchObject({ x: 6, y: 6 })
  expect(nextFrame(70_000).marks.destination).toBeNull()
})

test('with reduced motion the player still arrives, at the same pace', () => {
  motion.matches = true
  run()
  const { view } = nextFrame(1000)
  send.click(pointOf({ x: 6, y: 6 }, view))
  for (let time = 1000; time < 1000 + 2 * TILE_MS; time += 16) expect(nextFrame(time).time).toBe(0)
  nextFrame(1000 + 2 * TILE_MS)
  expect(player).toMatchObject({ x: 6, y: 6, destination: null })
})

test('a blocked tile is marked for a moment and the player stays', async () => {
  run()
  const { view } = nextFrame(1000)
  send.click(pointOf({ x: 4, y: 5 }, view))
  await Promise.resolve()
  expect(nextFrame(1016).marks).toEqual({ pointed: null, destination: null, refused: { x: 4, y: 5 } })
  expect(nextFrame(2000).marks.refused).toBeNull()
  expect(player).toMatchObject(start)
})

test('the tile under the mouse is marked, also when the room moves, but not under a finger', () => {
  place = { left: 8, top: 70, width: 300, height: 200 }
  run()
  const { view } = nextFrame(0)
  send.pointermove({ pointerType: 'touch', ...pointOf(start, view) })
  expect(nextFrame(0).marks.pointed).toBeNull()
  send.pointermove({ pointerType: 'mouse', ...pointOf(start, view) })
  expect(nextFrame(0).marks.pointed).toEqual(start)
  player.walkTo({ x: 5, y: 6 })
  while (player.destination) player.advance(100)
  expect(nextFrame(0).marks.pointed).toEqual({ x: 5, y: 6 })
  send.pointerleave({})
  expect(nextFrame(0).marks.pointed).toBeNull()
})

test('each arrow key moves one tile, and holding it does not skip any', () => {
  run()
  const press = (key: string, more = {}) => {
    const preventDefault = vi.fn()
    send.keydown({ key, preventDefault, ...more })
    return preventDefault
  }
  for (const [key, x, y] of [['ArrowDown', 4, 7], ['ArrowRight', 5, 7], ['ArrowUp', 5, 6], ['ArrowLeft', 4, 6]] as const) {
    expect(press(key)).toHaveBeenCalled()
    expect(player.destination).toEqual({ x, y })
    while (player.destination) player.advance(100)
  }
  press('ArrowRight')
  player.advance(100)
  press('ArrowRight')
  press('ArrowRight')
  expect(player.destination).toEqual({ x: 6, y: 6 })
  while (player.destination) player.advance(100)

  expect(press('ArrowLeft', { altKey: true })).not.toHaveBeenCalled()
  expect(press('Tab')).not.toHaveBeenCalled()
  expect(player.destination).toBeNull()
})

test('during a transition, clicks and arrow keys do nothing', () => {
  run()
  const { view } = nextFrame(0)
  getPhase.mockReturnValue('uncovering')
  send.click(pointOf({ x: 6, y: 6 }, view))
  send.keydown({ key: 'ArrowRight', preventDefault() {} })
  expect(player.destination).toBeNull()
  getPhase.mockReturnValue(null)
  send.click(pointOf({ x: 6, y: 6 }, view))
  expect(player.destination).toEqual({ x: 6, y: 6 })
})

test('a click on a doorway walks to its door', () => {
  place = { left: 8, top: 70, width: 800, height: 600 }
  run()
  const { view } = nextFrame(0)
  const door = { x: 0, y: 6 }
  const tile = pointOf(door, view)
  send.click({ clientX: tile.clientX - 8 * view.scale, clientY: tile.clientY - 30 * view.scale })
  expect(player.destination).toEqual(door)
})

test('the crew button stays over the crew member when the view moves', () => {
  place = { left: 8, top: 70, width: 200, height: 200 }
  run()
  const lefts = [{ x: 4, y: 6 }, { x: 9, y: 2 }].map((tile) => {
    Object.assign(player, tile)
    const { view } = nextFrame(0)
    const [left, top, width, height] = ['left', 'top', 'width', 'height'].map((side) => parseFloat(crewButton.style[side]))
    const feet = pointOf(sample.crew, view)
    expect(left + width / 2).toBe(feet.clientX - place.left)
    expect(top + height).toBe(feet.clientY - place.top)
    return left
  })
  expect(lefts[0]).not.toBe(lefts[1])
})

test('the sign of a door is over its doorway', () => {
  place = { left: 8, top: 70, width: 800, height: 600 }
  const sign = createBubble(90, 32)
  run([sign])
  const { view } = nextFrame(0)
  const { left, right, bottom } = sign.sides()
  const door = pointOf({ x: 0, y: 6 }, view)
  expect(sign.style.visibility).toBe('visible')
  expect((left + right) / 2).toBe(door.clientX - place.left - 8 * view.scale)
  expect(bottom).toBeLessThan(door.clientY - place.top - 50 * view.scale)
})

test('wherever the player is, the signs stay whole in the place and cover neither the crew, the player nor each other', () => {
  place = { left: 8, top: 70, width: 344, height: 300 }
  const signs = [createBubble(90, 32), createBubble(110, 32)]
  // Two doors that are close, as in the galley.
  const doors = [...sample.doors, { x: 0, y: 5, to: 'gate', facing: 'SE' } as const]
  run(signs, [], { ...sample, doors })
  for (let x = 0; x < 10; x++) {
    for (let y = 0; y < 10; y++) {
      Object.assign(player, { x, y })
      const { view } = nextFrame(0)
      const body = (tile: Tile) => {
        const { clientX, clientY } = pointOf(tile, view)
        const [middle, feet] = [clientX - place.left, clientY - place.top]
        return { left: middle - 24, right: middle + 24, top: feet - 76, bottom: feet }
      }
      const boxes = [...signs.map((sign) => sign.sides()), body(sample.crew), body(player), playerName.sides()]
      signs.forEach((_, i) => {
        const sign = boxes[i]
        expect(Math.min(sign.left, sign.top, place.width - sign.right, place.height - sign.bottom)).toBeGreaterThanOrEqual(0)
        for (const box of boxes.slice(i + 1)) {
          const apart = sign.right <= box.left || sign.left >= box.right || sign.bottom <= box.top || sign.top >= box.bottom
          expect(apart, `at ${x}, ${y}`).toBe(true)
        }
      })
    }
  }
})

function createBubble(offsetWidth: number, offsetHeight: number) {
  const style = { setProperty: vi.fn() } as Record<string, unknown>
  const sides = () => {
    const [left, top] = [parseFloat(style.left as string), parseFloat(style.top as string)]
    return { left, top, right: left + offsetWidth, bottom: top + offsetHeight }
  }
  return { offsetWidth, offsetHeight, style, sides }
}

test('the name of the player goes just above the head, under the speech bubbles', () => {
  place = { left: 8, top: 70, width: 800, height: 600 }
  const bubble = createBubble(100, 30)
  run([], [bubble])
  const { view } = nextFrame(0)
  const { clientX, clientY } = pointOf(player, view)
  const { left, right, top, bottom } = playerName.sides()
  expect(playerName.style.visibility).toBe('visible')
  expect((left + right) / 2).toBe(clientX - place.left)
  expect(bottom).toBeLessThan(clientY - place.top - 38 * view.scale)
  expect(bubble.sides().bottom).toBeLessThan(top)
})

test('the name of the player goes over the names of those beside them, and not of those farther away', () => {
  place = { left: 8, top: 70, width: 800, height: 600 }
  const named = (x: number, nameUp: number) => ({ ...player, x, nameUp, label: { offsetWidth: 40, offsetHeight: 16, style: {} } }) as unknown as Person
  run()
  nextFrame(0)
  const alone = playerName.sides().bottom
  people = [named(player.x, 9), named(player.x, 0)]
  const { view } = nextFrame(0)
  const head = pointOf(player, view).clientY - place.top - 38 * view.scale
  expect(playerName.sides().bottom).toBeLessThan(head - 9 * view.scale - 16)
  people = [named(player.x + 4, 0)]
  nextFrame(0)
  expect(playerName.sides().bottom).toBe(alone)
})

test('speech bubbles stack above the player without covering each other, the newest lowest', () => {
  place = { left: 8, top: 70, width: 800, height: 600 }
  const [first, second, third] = [createBubble(100, 30), createBubble(200, 80), createBubble(40, 30)]
  run([], [first, second, third])
  const { view } = nextFrame(0)
  const head = pointOf(player, view).clientY - place.top - 38 * view.scale
  expect(third.sides().bottom).toBeLessThan(head)
  expect(second.sides().bottom).toBeLessThan(third.sides().top)
  expect(first.sides().bottom).toBeLessThan(second.sides().top)
})

test('a speech bubble follows the player as it walks', () => {
  place = { left: 8, top: 70, width: 800, height: 600 }
  const bubble = createBubble(40, 30)
  run([], [bubble])
  const center = () => (bubble.sides().left + bubble.sides().right) / 2
  nextFrame(1000)
  const before = center()
  player.walkTo({ x: 5, y: 6 })
  nextFrame(1100)
  const { view } = nextFrame(1200)
  expect(center()).toBeGreaterThan(before)
  expect(center()).toBe(pointOf(player, view).clientX - place.left)
})

test('speech bubbles stay whole inside the place, and the oldest ones without room are hidden', () => {
  place = { left: 8, top: 70, width: 300, height: 200 }
  for (const tile of [{ x: 0, y: 6 }, { x: 9, y: 2 }, { x: 0, y: 0 }]) {
    Object.assign(player, tile)
    const [old, newest] = [createBubble(290, 110), createBubble(290, 110)]
    run([], [old, newest])
    nextFrame(0)
    const { left, top, right, bottom } = newest.sides()
    expect(Math.min(left, top)).toBeGreaterThanOrEqual(0)
    expect(right).toBeLessThanOrEqual(300)
    expect(bottom).toBeLessThanOrEqual(200)
    expect([old.style.visibility, newest.style.visibility]).toEqual(['hidden', 'visible'])
  }
})

test('what another person says goes over their name and follows them, whole inside the place also when they are out of view', () => {
  place = { left: 8, top: 70, width: 400, height: 400 }
  const bubble = createBubble(100, 30)
  const person = { ...player, x: 8, y: 6, draw() {}, nameUp: 0, label: { offsetWidth: 40, offsetHeight: 16, style: {} }, bubble } as unknown as Person
  people = [person]
  run()
  const sides = () => {
    const [left, top] = (bubble.style.transform as string).match(/-?\d+/g)!.map(Number)
    return { left, top, right: left + 100, bottom: top + 30 }
  }
  nextFrame(0)
  const before = sides()
  expect(bubble.style.visibility).toBe('visible')
  expect((before.left + before.right) / 2).toBe(person.head!.x)
  expect(before.bottom).toBeLessThan(person.head!.y - 16)
  person.x += 0.5
  nextFrame(0)
  expect(sides().left).toBeGreaterThan(before.left)
  for (const tile of [{ x: 0, y: 0 }, { x: 9, y: 0 }, { x: 0, y: 9 }, { x: 9, y: 9 }]) {
    Object.assign(person, tile)
    nextFrame(0)
    const { left, top, right, bottom } = sides()
    expect(Math.min(left, top, 400 - right, 400 - bottom)).toBeGreaterThanOrEqual(0)
  }
})

test('what another person says moves off the name of the player', () => {
  place = { left: 0, top: 0, width: 300, height: 400 }
  const bubble = createBubble(100, 30)
  people = [{ ...player, x: 4, y: 7, draw() {}, nameUp: 0, label: { offsetWidth: 40, offsetHeight: 16, style: {} }, bubble } as unknown as Person]
  run()
  nextFrame(0)
  expect(bubble.style.visibility).toBe('visible')
  const [left, top] = (bubble.style.transform as string).match(/-?\d+/g)!.map(Number)
  const name = { left: parseFloat(playerName.style.left as string), top: parseFloat(playerName.style.top as string) }
  expect(left + 100 <= name.left || left >= name.left + 60 || top + 30 <= name.top || top >= name.top + 16).toBe(true)
})

test('a held arrow key heads for the end of the line until it comes up, or the focus goes away', () => {
  run()
  const press = (key: string, repeat: boolean) => send.keydown({ key, repeat, preventDefault() {} })
  press('ArrowRight', false)
  expect(player.heading).toBeNull()
  press('ArrowRight', true)
  expect(player.heading).toEqual({ x: 7, y: 6 })
  send.keyup({ key: 'ArrowUp' })
  expect(player.heading).toEqual({ x: 7, y: 6 })
  send.keyup({ key: 'ArrowRight' })
  expect(player.heading).toBeNull()
  press('ArrowRight', true)
  send.focusout({})
  expect(player.heading).toBeNull()
  press('ArrowRight', true)
  press('ArrowDown', false)
  expect(player.heading).toBeNull()
})

test('a held arrow key heads for a door too', () => {
  player.enter(sample, { x: 2, y: 6 }, 'SW')
  run()
  send.keydown({ key: 'ArrowLeft', repeat: true, preventDefault() {} })
  expect(player.heading).toEqual({ x: 0, y: 6 })
})

test('the others are drawn with the player, with their name over the head, and a click walks to their tile', () => {
  place = { left: 8, top: 70, width: 800, height: 600 }
  const label = { style: {} as Record<string, string> }
  const person = { x: 6, y: 6, nameUp: 9, label, draw() {} } as unknown as Person
  people = [person]
  run()
  const { view } = nextFrame(0)
  expect(draw.mock.lastCall![2]).toEqual([player, person])
  const feet = pointOf(person, view)
  expect(person.head!.x).toBe(feet.clientX - place.left)
  expect(person.head!.y).toBeLessThan(feet.clientY - place.top - 30 * view.scale)
  expect(label.style.transform).toContain(`translate(${Math.round(person.head!.x)}px, ${Math.round(person.head!.y - 9 * view.scale)}px)`)
  send.click(feet)
  expect(player.destination).toEqual({ x: 6, y: 6 })
})
