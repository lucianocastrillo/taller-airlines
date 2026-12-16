import { turned, type Part } from '../engine/turned.ts'
import { palette } from '../ui/palette.ts'

const { gray, pale } = palette.laminate

// Boards in a lighter frame, with a brace across each side.
export function crateParts(u: number, v: number, z: number, size: number, height: number): Part[] {
  const brace = Array.from({ length: size - 4 }, (_, i) => [i + 2, 2 + Math.floor((i * (height - 5)) / (size - 5))])
  const front = (along: number, up: number, width: number, tall: number, color: Part[6]): Part => [u + along, v + size, z + up, width, 0, tall, color]
  const side = (along: number, up: number, width: number, tall: number, color: Part[6]): Part => [u + size, v + along, z + up, 0, width, tall, color]
  return [
    [u, v, z, size, size, height, gray],
    ...[4, 8].map((line): Part => [u + 1, v + line, z + height, size - 2, 1, 0, gray.shadow]),
    ...[front, side].flatMap((face) => [
      ...[5, 9].map((line) => face(0, line, size, 1, gray.shadow)),
      ...brace.map(([along, up]) => face(along, up, 1, 2, pale)),
      face(0, 0, size, 2, pale),
      face(0, height - 2, size, 2, pale),
      face(0, 0, 2, height, pale),
      face(size - 2, 0, 2, height, pale),
    ]),
  ]
}

export const cargoCrate = turned(['SW'], {
  size: [1, 1],
  height: 16,
  base: [1, 1, 14, 14],
  parts: crateParts(1, 1, 0, 14, 15),
}).SW
