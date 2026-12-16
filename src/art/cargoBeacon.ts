import type { Sprite } from '../engine/sprite.ts'
import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { iron } = palette.metal
const { amber } = palette.signal

const lamp = (light: Part[]) =>
  turned(['SW'], {
    size: [1, 1],
    height: 68,
    hung: true,
    parts: [[4, 0, 44, 8, 2, 14, iron], [4, 2, 44, 8, 5, 3, iron], ...light, [5, 2, 55, 6, 4, 2, iron]],
  }).SW

const on = lamp([[5, 2, 47, 6, 4, 8, amber], [6, 6, 48, 3, 0, 5, amber.highlight]])
const off = lamp([[5, 2, 47, 6, 4, 8, amber.shadow]])

// The light that warns that the belt is moving.
export const cargoBeacon: Sprite = {
  ...on,
  animation: { frames: 2, frameMs: 700 },
  draw: (context, frame) => (frame ? off : on).draw(context, frame),
}
