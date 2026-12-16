import { box, left, right, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

const { clothes, glass, metal, signal, upholstery } = palette
const SNACKS = [clothes.coral, clothes.gold, clothes.moss, clothes.azure]

// Taller than a person. Its front looks to the bottom left.
export const vendingMachine: Sprite = {
  size: [1, 1],
  height: 52,
  shadow: [4, 2, 13, 13],
  draw(context) {
    box(context, 2, 2, 0, 12, 12, 3, metal.iron)
    box(context, 1, 1, 3, 14, 14, 45, upholstery.teal)
    left(context, 1, 15, 47, 14, 1, upholstery.teal.highlight)
    left(context, 1, 15, 3, 1, 44, upholstery.teal.highlight)
    // Lit name strip, shelves and the slot below.
    left(context, 3, 15, 40, 11, 5, signal.amber.base)
    left(context, 4, 15, 42, 8, 1, signal.amber.highlight)
    left(context, 3, 15, 15, 8, 23, glass.smoked.shadow)
    for (let shelf = 0; shelf < 4; shelf++) {
      left(context, 3, 15, 15 + shelf * 6, 8, 1, metal.steel.base)
      for (let i = 0; i < 2; i++) {
        const { base, highlight } = SNACKS[(shelf + i * 2) % SNACKS.length]
        left(context, 4 + i * 4, 15, 16 + shelf * 6, 2, 3, base)
        left(context, 4 + i * 4, 15, 18 + shelf * 6, 1, 1, highlight)
      }
    }
    left(context, 12, 15, 26, 2, 4, metal.steel.highlight)
    left(context, 12, 15, 22, 2, 1, signal.green.base)
    left(context, 4, 15, 6, 8, 5, clothes.charcoal.shadow)
    for (let z = 10; z < 20; z += 3) right(context, 15, 5, z, 6, 1, clothes.charcoal.shadow)
  },
}
