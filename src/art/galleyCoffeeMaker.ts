import type { Sprite } from '../engine/sprite.ts'
import { picture, turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { birch } = palette.wood
const { steel, iron, brass } = palette.metal
const { navy, coral } = palette.upholstery
const { cream, brick } = palette.clothes
const { red } = palette.signal

// Steam over the cup, seen against the dark inside of the machine. Each frame starts one row lower and it repeats.
const steam = ['s..s..', 's..s..', '.s..s.', '.s..s.']

function coffeeMakerAt(frame: number) {
  const light = frame < steam.length / 2 ? red.base : red.shadow
  const risen = [...steam, ...steam].slice(0, 6).map((_, row) => steam[(row + frame) % steam.length])
  return turned(['SW'], {
    size: [3, 1],
    height: 44,
    base: [0, 1, 48, 11],
    parts: [
      [0, 1, 0, 48, 10, 3, iron],
      [0, 0, 3, 48, 12, 18, steel],
      ...[1, 17, 33].flatMap((u): Part[] => [
        [u, 12, 4, 14, 0, 15, navy],
        [u, 12, 18, 14, 0, 1, navy.highlight],
        [u + 13, 12, 4, 1, 0, 14, navy.shadow],
        [u + 5, 12, 15, 4, 0, 1, brass.highlight],
      ]),
      [0, 0, 21, 48, 13, 2, birch],
      // The coffee maker.
      [3, 2, 23, 18, 8, 19, brick],
      [3, 10, 41, 18, 0, 1, brick.highlight],
      [5, 10, 24, 10, 0, 13, iron.shadow],
      [8, 10, 35, 4, 0, 2, steel.base],
      [5, 10, 23, 10, 0, 1, steel.highlight],
      ...picture(7, 10, 34, risen, { s: cream.highlight }),
      [7, 10, 24, 5, 0, 4, cream.base],
      [12, 10, 25, 1, 0, 2, cream.base],
      [17, 10, 36, 2, 0, 2, light],
      [17, 10, 32, 2, 0, 2, steel.highlight],
      [17, 10, 29, 2, 0, 1, steel.highlight],
      // A metal box for the meals, and a jug.
      [25, 2, 23, 11, 8, 8, steel],
      [29, 10, 27, 3, 0, 2, coral.base],
      [40, 4, 23, 5, 5, 9, cream],
      [40, 4, 32, 5, 5, 2, navy],
    ],
  }).SW
}

const frames = steam.map((_, frame) => coffeeMakerAt(frame))

// On its own cabinet against the wall. Its light blinks and the coffee steams.
export const galleyCoffeeMaker: Sprite = {
  ...frames[0],
  animation: { frames: frames.length, frameMs: 250 },
  draw: (context, frame) => frames[frame].draw(context, frame),
}
