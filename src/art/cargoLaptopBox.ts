import type { LaptopStatus } from '../data/talents.ts'
import type { Sprite } from '../engine/sprite.ts'
import { picture, turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { pale, slate } = palette.laminate
const { teal } = palette.upholstery
const { steel, iron } = palette.metal
const { cream, moss, charcoal } = palette.clothes
const { clear, smoked } = palette.glass

const piece = (height: number, parts: Part[]) =>
  turned(['SW'], { size: [1, 1], height, base: [1, 2, 14, 12], parts }).SW

// The box with the laptop of the talent, in each stage.
export const cargoLaptopBox: Record<LaptopStatus, Sprite> = {
  // Open on a packing table, with the laptop half way in.
  preparing: piece(36, [
    ...[1, 13].flatMap((u): Part[] => [2, 12].map((v) => [u, v, 0, 2, 2, 11, iron])),
    [1, 2, 11, 14, 12, 2, steel],
    [2, 3, 13, 12, 9, 9, pale],
    [3, 4, 22, 10, 7, 0, slate.shadow],
    [2, 12, 18, 12, 1, 4, pale.highlight],
    [3, 7, 22, 10, 1, 10, steel],
    [4, 8, 23, 8, 0, 8, smoked],
    [5, 8, 29, 2, 0, 1, smoked.highlight],
  ]),
  // Closed on a hand truck, with its tape and its shipping label.
  in_transit: piece(36, [
    [2, 2, 0, 2, 12, 3, charcoal],
    [12, 2, 0, 2, 12, 3, charcoal],
    [1, 2, 3, 14, 12, 1, steel],
    [2, 2, 4, 2, 1, 28, teal],
    [12, 2, 4, 2, 1, 28, teal],
    [2, 2, 32, 12, 1, 2, iron],
    [2, 4, 4, 12, 9, 15, pale],
    [7, 4, 19, 2, 9, 0, teal],
    [7, 13, 14, 2, 0, 5, teal],
    [3, 13, 6, 8, 0, 7, cream],
    [4, 13, 11, 6, 0, 1, charcoal],
    [4, 13, 9, 4, 0, 1, charcoal],
    [4, 13, 7, 1, 0, 1, charcoal],
    [6, 13, 7, 2, 0, 1, charcoal],
  ]),
  // On the floor with a ribbon, and the laptop open on top, with a check on its screen.
  delivered: piece(28, [
    [1, 2, 0, 14, 12, 10, pale],
    [3, 14, 0, 2, 0, 10, moss],
    [11, 14, 0, 2, 0, 10, moss],
    [15, 7, 0, 0, 2, 10, moss],
    [2, 6, 10, 12, 7, 1, steel],
    [3, 8, 11, 10, 3, 0, iron],
    [2, 5, 11, 12, 1, 11, steel],
    [3, 6, 12, 10, 0, 9, clear.highlight],
    ...picture(4, 6, 19, ['.......#', '......##', '#....##.', '##..##..', '.####...', '..##....'], { '#': moss.shadow }),
  ]),
}
