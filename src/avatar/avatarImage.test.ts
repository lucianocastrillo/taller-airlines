import { afterEach, expect, test, vi } from 'vitest'
import { walkStep } from './avatar.ts'
import { CANVAS_SIZE, FEET } from './AvatarCanvas.tsx'
import { drawAvatarImage } from './avatarImage.ts'

afterEach(() => vi.unstubAllGlobals())

test('each picture is painted once, whole, and then only copied', () => {
  const rects: number[][] = []
  const createElement = vi.fn(() => ({ getContext: () => ({ fillRect: (...box: number[]) => rects.push(box) }) }))
  vi.stubGlobal('document', { createElement })
  const drawImage = vi.fn()
  const draw = (time: number) => drawAvatarImage({ drawImage } as unknown as CanvasRenderingContext2D, {}, 'SE', 'walk', time)

  for (let time = 0; time < 8 * walkStep.frameMs; time += 16) draw(time)
  expect(createElement).toHaveBeenCalledTimes(4)
  expect(drawImage).toHaveBeenCalledTimes(60)
  expect(drawImage.mock.lastCall!.slice(1)).toEqual([-FEET.x, -FEET.y])
  // The shadow fits too.
  for (const [x, y, width, height] of rects) {
    expect(x >= 0 && y >= 0 && x + width <= CANVAS_SIZE.width && y + height <= CANVAS_SIZE.height).toBe(true)
  }
})
