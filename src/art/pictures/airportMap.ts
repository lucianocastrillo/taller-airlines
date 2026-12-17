import type { AreaId } from '../../engine/room.ts'
import { outline, palette } from '../../ui/palette.ts'

const { floor, wall, laminate, glass, night, upholstery, clothes, signal } = palette

const WIDTH = 144
const HEIGHT = 196
const ROOM = { width: 44, height: 64 }

// The terminal above and the plane below, with its nose to the left. The doors join the same areas as in src/rooms/.
const rooms: Record<AreaId, { x: number; y: number; width: number; height: number }> = {
  'check-in': { x: 4, y: 12, ...ROOM },
  security: { x: 50, y: 12, ...ROOM },
  gate: { x: 96, y: 12, ...ROOM },
  cockpit: { x: 4, y: 112, ...ROOM },
  galley: { x: 50, y: 112, ...ROOM },
  cargo: { x: 96, y: 112, ...ROOM },
}

// The airport from above, for the map. The text and the stamps go over it.
export const airportMap = {
  width: WIDTH,
  height: HEIGHT,
  rooms,
  draw(context: CanvasRenderingContext2D) {
    function fill(x: number, y: number, width: number, height: number, color: string) {
      context.fillStyle = color
      context.fillRect(x, y, width, height)
    }
    // A wing or a fin, swept back to the tail. Down is 1 for the near one and -1 for the far one.
    function wing(x: number, width: number, length: number, down: 1 | -1) {
      for (let i = 0; i < length; i++) {
        const y = down === 1 ? 182 + i : 105 - i
        const across = width - Math.floor(i / 2)
        fill(x + i, y, across, 1, outline)
        if (i < length - 1) fill(x + i + 1, y, across - 2, 1, down === 1 ? laminate.pale.shadow : laminate.pale.base)
      }
    }

    fill(0, 0, WIDTH, HEIGHT, night.grass.highlight)
    fill(0, 80, WIDTH, HEIGHT - 80, floor.ash.shadow)
    for (let x = 2; x < WIDTH; x += 12) fill(x, 191, 6, 1, signal.amber.base)

    // The terminal: its roof, with light on the top and left edges, and its front.
    fill(0, 8, WIDTH, 74, outline)
    fill(1, 9, WIDTH - 2, 70, wall.slate.base)
    fill(1, 9, WIDTH - 2, 1, wall.slate.highlight)
    fill(1, 9, 1, 70, wall.slate.highlight)
    fill(1, 79, WIDTH - 2, 2, wall.slate.shadow)

    // The plane: wings, fins at the tail, the rounded nose and the body.
    for (const down of [-1, 1] as const) {
      wing(55, 24, 12, down)
      wing(120, 14, 7, down)
    }
    const nose = [10, 7, 5, 4, 3, 2, 2, 1, 1, 1]
    const start = (y: number) => nose[Math.min(y - 106, 181 - y)] ?? 0
    for (let y = 106; y < 182; y++) fill(start(y), y, WIDTH - start(y), 1, outline)
    for (let y = 107; y < 181; y++) {
      const x = Math.max(start(y - 1), start(y + 1)) + 1
      fill(x, y, WIDTH - x - 1, 1, y > 177 ? laminate.pale.shadow : y === 107 ? laminate.pale.highlight : laminate.pale.base)
    }
    fill(1, 128, 2, 32, glass.smoked.base)
    for (const x of [52, 60, 68, 76, 98, 106, 114, 122, 130]) fill(x, 109, 3, 2, glass.smoked.base)
    fill(6, 179, WIDTH - 7, 1, upholstery.teal.base)

    // From the gate to the galley.
    for (const [x, y, width, height] of [[103, 80, 10, 14], [83, 88, 30, 10], [83, 88, 10, 20]]) fill(x, y, width, height, outline)
    for (const [x, y, width, height] of [[104, 79, 8, 14], [84, 89, 28, 8], [84, 89, 8, 20]]) fill(x, y, width, height, clothes.cream.shadow)

    for (const { x, y, width, height } of Object.values(rooms)) {
      fill(x - 1, y - 1, width + 2, height + 2, outline)
      fill(x, y, width, height, y < 100 ? floor.mist.highlight : wall.frost.highlight)
    }
    // The doors.
    for (const x of [48, 94]) {
      for (const y of [58, 160]) fill(x, y, 2, 10, clothes.cream.shadow)
    }
    fill(104, 76, 8, 4, clothes.cream.shadow)
    fill(84, 108, 8, 4, clothes.cream.shadow)
  },
}
