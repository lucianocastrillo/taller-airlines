import { turned } from '../engine/turned.ts'
import { crateParts } from './cargoCrate.ts'

export const cargoCrateStack = turned(['SW'], {
  size: [1, 1],
  height: 30,
  base: [1, 1, 14, 14],
  parts: [...crateParts(1, 1, 0, 14, 15), ...crateParts(2, 2, 15, 12, 13)],
}).SW
