import { expect, test } from 'vitest'
import { gateScreen } from '../../art/gateScreen.ts'
import { gateWindow } from '../../art/gateWindow.ts'
import { characterBox, depthOrder, furnitureBox } from '../../engine/iso.ts'
import { findRoute, sameTile } from '../../engine/route.ts'
import type { Sprite } from '../../engine/sprite.ts'
import { gate } from '../../rooms/gate.ts'
import { palette } from '../../ui/palette.ts'
import { gateCrew } from './crew.ts'

const isFree = (x: number, y: number) => gate.floor.tiles[y]?.[x] === '.'

test('every free tile, and a place beside the crew member, can be reached from the entry', () => {
  gate.floor.tiles.forEach((row, y) =>
    [...row].forEach((_, x) => {
      if (!isFree(x, y) || sameTile({ x, y }, gate.crew)) return
      expect(findRoute(gate, gate.entry, (tile) => sameTile(tile, { x, y })), `${x}, ${y}`).not.toBeNull()
    }),
  )
  const beside = findRoute(gate, gate.entry, ({ x, y }) => Math.abs(x - gate.crew.x) + Math.abs(y - gate.crew.y) === 1)
  expect(beside).not.toBeNull()
})

// On the corners of a piece, someone is beside it on the screen: neither covers the other.
test.each(gate.furniture)('the avatar is behind or in front of the piece at $x, $y on every free tile around it', ({ x, y, sprite }) => {
  const [width, depth] = sprite.size
  const piece = { box: furnitureBox({ x, y, sprite }) }
  const sides = [
    ...Array.from({ length: width }, (_, i) => [{ x: x + i, y: y - 1, behind: true }, { x: x + i, y: y + depth, behind: false }]).flat(),
    ...Array.from({ length: depth }, (_, j) => [{ x: x - 1, y: y + j, behind: true }, { x: x + width, y: y + j, behind: false }]).flat(),
  ].filter((tile) => isFree(tile.x, tile.y))
  expect(sides).not.toHaveLength(0)
  for (const { behind, ...tile } of sides) {
    const avatar = { box: characterBox(tile) }
    expect(depthOrder([piece, avatar]).indexOf(avatar) === 0, `${tile.x}, ${tile.y}`).toBe(behind)
    expect(depthOrder([avatar, piece]).indexOf(avatar) === 0, `${tile.x}, ${tile.y}`).toBe(behind)
  }
})

// How many pixels of a color a frame has.
function count(sprite: Sprite, frame: number, color: string) {
  let pixels = 0
  const context = {
    fillStyle: '',
    fillRect(_x: number, _y: number, width: number, height: number) {
      if (context.fillStyle === color) pixels += width * height
    },
  }
  sprite.draw(context as unknown as CanvasRenderingContext2D, frame)
  return pixels
}

test('the runway lights go off one after another, and all are on in the still frame', () => {
  const { frames } = gateWindow.SW.animation!
  const off = Array.from({ length: frames }, (_, frame) => count(gateWindow.SW, frame, palette.signal.amber.shadow))
  expect(off[0]).toBe(0)
  expect(Math.max(...off)).toBeGreaterThan(0)
})

test('the lights of the screen blink, and are on in the still frame', () => {
  expect(count(gateScreen.SE, 0, palette.signal.green.shadow)).toBe(0)
  expect(count(gateScreen.SE, 1, palette.signal.green.shadow)).toBeGreaterThan(0)
})

test('the card explains the welcome call and the onboarding session, and who is on a blocked step', () => {
  expect(gateCrew.team).toBe('Onboarding team')
  for (const text of ['welcome call', 'onboarding session', 'Blocked, the Onboarding team is on it']) expect(gateCrew.whatWeDo).toContain(text)
})
