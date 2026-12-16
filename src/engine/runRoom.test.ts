import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { sample } from '../rooms/sample.ts'
import { toPixels, type View } from './iso.ts'
import { runRoom } from './runRoom.ts'

const draw = vi.hoisted(() => vi.fn())
vi.mock('./drawRoom.ts', () => ({ createRoomDrawer: () => draw }))

const focus = { x: 4, y: 6 }
let place = { left: 0, top: 0, width: 0, height: 0 }
let requests: ((time: number) => void)[] = []
const canvas = {
  width: 300,
  height: 150,
  style: {} as Record<string, string>,
  parentElement: { getBoundingClientRect: () => place },
  getContext: () => ({}),
  getBoundingClientRect: () => ({ left: place.left + parseFloat(canvas.style.left), top: place.top + parseFloat(canvas.style.top) }),
  addEventListener: (_: string, listener: (event: object) => void) => (click = listener),
  removeEventListener: vi.fn(),
}
let click: (event: object) => void
const motion = { matches: false }

beforeEach(() => {
  requests = []
  draw.mockClear()
  motion.matches = false
  vi.stubGlobal('window', { devicePixelRatio: 1, matchMedia: () => motion })
  vi.stubGlobal('requestAnimationFrame', (callback: (time: number) => void) => requests.push(callback))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})
afterEach(() => vi.unstubAllGlobals())

function nextFrame(time: number) {
  requests.pop()!(time)
  const [, view, , marked, drawnTime] = draw.mock.lastCall!
  return { view: view as View, marked, time: drawnTime as number }
}

function start() {
  return runRoom(canvas as unknown as HTMLCanvasElement, sample, [], focus)
}

test.each([1, 1.25, 1.5, 2, 3])('at a density of %s, art pixels are whole device pixels and fill the place', (density) => {
  place = { left: 8.3, top: 74.13, width: 803.7, height: 501.2 }
  window.devicePixelRatio = density
  start()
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
  start()
  for (const size of [{ width: 360, height: 520 }, { width: 780, height: 300 }]) {
    place = { left: 8, top: 70, ...size }
    const { view } = nextFrame(0)
    const corner = toPixels(focus)
    // The middle of the focus tile is inside the place.
    const x = (view.x + corner.x) * view.scale
    const y = (view.y + corner.y + 8) * view.scale
    expect(x > 0 && x < size.width && y > 0 && y < size.height).toBe(true)
    click({ clientX: place.left + x, clientY: place.top + y })
    expect(nextFrame(0).marked).toEqual(focus)
    click({ clientX: place.left + (view.x - 170) * view.scale, clientY: place.top + y })
    expect(nextFrame(0).marked).toBeNull()
  }
})

test('time only advances with the frames the browser gives, and stands still with reduced motion', () => {
  const stop = start()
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
