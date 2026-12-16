import { expect, test } from 'vitest'
import { palette } from '../ui/palette.ts'
import type { Facing } from './room.ts'
import type { Sprite } from './sprite.ts'
import { turned } from './turned.ts'
import { opening } from './walls.ts'

// The color of each pixel, by its x and y.
function painted(sprite: Sprite) {
  const colors = new Map<string, string>()
  const context = {
    fillStyle: '',
    fillRect(x: number, y: number, width: number, height: number) {
      for (let i = x; i < x + width; i++) for (let j = y; j < y + height; j++) colors.set(`${i},${j}`, context.fillStyle)
    },
  }
  sprite.draw(context as unknown as CanvasRenderingContext2D, 0)
  return colors
}

const { coral, pine } = palette.clothes
const facings: Facing[] = ['SW', 'SE', 'NE', 'NW']

test('a turned piece keeps the light from the top left, and its shadow to the right', () => {
  const pieces = turned(facings, { size: [1, 1], height: 8, base: [0, 0, 16, 16], parts: [[0, 0, 0, 16, 16, 8, coral]] })
  for (const facing of facings) {
    const colors = painted(pieces[facing])
    expect(colors.get('0,0'), `${facing} top`).toBe(coral.highlight)
    expect(colors.get('-8,10'), `${facing} left`).toBe(coral.base)
    expect(colors.get('8,10'), `${facing} right`).toBe(coral.shadow)
    expect(pieces[facing].shadow, facing).toEqual([3, 1, 16, 16])
  }
})

test('a detail painted on the front only shows when the front does, with the light of its side', () => {
  const pieces = turned(facings, {
    size: [1, 1],
    height: 8,
    parts: [
      [0, 0, 0, 16, 16, 8, coral],
      [4, 16, 2, 8, 0, 4, pine],
    ],
  })
  const tones = facings.map((facing) => {
    const colors = new Set(painted(pieces[facing]).values())
    return Object.values(pine).filter((color) => colors.has(color))
  })
  expect(tones).toEqual([[pine.base], [pine.shadow], [], []])
})

test('the frame of an opening is lighter on the wall that gets the light', () => {
  const { SW, SE } = opening({
    tiles: 1,
    inside: (along, z) => along >= 2 && along < 14 && z >= 10 && z < 30,
    frame: coral,
    side: coral,
    sill: coral.base,
    view: () => pine.base,
  })
  const lit = (sprite: Sprite) => [...painted(sprite).values()].filter((color) => color === coral.highlight).length
  expect(lit(SW)).toBeGreaterThan(lit(SE))
})
