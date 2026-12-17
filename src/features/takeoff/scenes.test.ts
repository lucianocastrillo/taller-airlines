import { expect, test } from 'vitest'
import { defaultLook } from '../../avatar/avatar.ts'
import { drawScene, sceneAt, scenes, TOTAL_MS } from './scenes.ts'

type Rect = [number, number, number, number, string]

function draw(width: number, height: number, time: number, still = false, others = 0) {
  const rects: Rect[] = []
  const context = {
    fillStyle: '',
    fillRect(...place: [number, number, number, number]) {
      rects.push([...place, this.fillStyle])
    },
  }
  drawScene(context as unknown as CanvasRenderingContext2D, width, height, time, defaultLook, still, Array(others).fill(defaultLook))
  return rects
}

test('the scenes play in order, and all of it takes from 10 to 20 seconds', () => {
  const played = new Set<string>()
  for (let time = 0; time <= TOTAL_MS; time += 100) played.add(sceneAt(time).name)
  expect([...played]).toEqual(['seatbelt', 'liftoff', 'clouds', 'welcome'])
  expect(TOTAL_MS).toBeGreaterThanOrEqual(10_000)
  expect(TOTAL_MS).toBeLessThanOrEqual(20_000)
})

// A phone upright and sideways, with little height left by the browser, and a wide desktop.
test.each([[180, 320], [180, 400], [320, 180], [320, 140], [430, 180]])('at %i x %i every frame is on whole pixels and leaves nothing empty', (width, height) => {
  for (let time = 0; time <= TOTAL_MS + 3000; time += 490) {
    const rects = draw(width, height, time)
    expect(rects.flatMap((rect) => rect.slice(0, 4)).every(Number.isInteger)).toBe(true)
    const covered = new Uint8Array(width * height)
    for (const [x, y, w, h] of rects) {
      for (let row = Math.max(0, y); row < Math.min(height, y + h); row++) {
        covered.fill(1, row * width + Math.max(0, Math.min(width, x)), row * width + Math.max(0, Math.min(width, x + w)))
      }
    }
    expect(covered.includes(0)).toBe(false)
  }
})

test('with reduced motion nothing moves within a scene and there is no confetti', () => {
  for (const { start } of scenes) expect(draw(180, 320, start + 2500, true)).toEqual(draw(180, 320, start, true))
  // The welcome is the same picture as the cabin: what it adds is the text of the page.
  expect(draw(180, 320, scenes[3].start, true)).toEqual(draw(180, 320, scenes[2].start, true))
  expect(draw(180, 320, scenes[2].start + 500)).not.toEqual(draw(180, 320, scenes[2].start))
})

test.each([[180, 320, 2], [320, 180, 4], [430, 180, 6]])('at %i x %i the others fill the %i seats that fit around the talent, also with reduced motion', (width, height, seats) => {
  for (const still of [false, true]) {
    for (const { start } of scenes.slice(2)) {
      const cabin = (others: number) => draw(width, height, start, still, others)
      const alone = cabin(0).length
      const one = cabin(1).length - alone
      expect(one).toBeGreaterThan(0)
      expect(cabin(seats).length).toBe(alone + seats * one)
      expect(cabin(50)).toEqual(cabin(seats))
      expect(cabin(50).flatMap((rect) => rect.slice(0, 4)).every(Number.isInteger)).toBe(true)
    }
  }
})
