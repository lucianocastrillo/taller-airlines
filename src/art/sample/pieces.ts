import type { Room } from '../../engine/room.ts'
import type { Sprite } from '../../engine/sprite.ts'
import { palette } from '../../ui/palette.ts'
import { cabinFloor } from '../cabinFloor.ts'
import { cabinWalls } from '../cabinWalls.ts'
import { areaSign, directionSign } from '../sign.ts'
import { terminalFloor } from '../terminalFloor.ts'
import { terminalWalls } from '../terminalWalls.ts'

type Piece = { name: string; sprites: Record<string, Sprite> }

// Every file of art, so a new piece is on the sample page and in the tests without adding it to a list.
const files = import.meta.glob<Record<string, Sprite | Record<string, Sprite> | (() => void)>>('../*.ts', { eager: true })

export const pieces: Piece[] = [
  ...Object.values(files).flatMap((file) =>
    Object.entries(file).flatMap(([name, art]): Piece[] => {
      if (typeof art === 'function') return []
      return [{ name, sprites: 'draw' in art ? { 'one facing': art as Sprite } : art }]
    }),
  ),
  // What takes a text: one of each icon and arrow.
  { name: 'areaSign', sprites: areaSign('Check-in', 'ticket') },
  { name: 'areaSign', sprites: areaSign('Security', 'shield') },
  { name: 'areaSign', sprites: areaSign('Gate', 'plane') },
  { name: 'areaSign', sprites: areaSign('Cargo', 'crate') },
  { name: 'areaSign', sprites: areaSign('Galley', 'cup') },
  { name: 'areaSign', sprites: areaSign('Cockpit', 'wheel') },
  { name: 'directionSign', sprites: directionSign('Gate', 'plane', 'left') },
  { name: 'directionSign', sprites: directionSign('Gate', 'plane', 'right') },
  { name: 'directionSign', sprites: directionSign('Gate', 'plane', 'down') },
]

function show(sprite: Sprite, facing: string, onBoard: boolean): Room {
  const [x, y] = sprite.size
  const hung = [{ at: 0, sprite }]
  // Space for its shadow.
  const [width, depth] = sprite.hung ? [x, y] : [x + 1, y + 1]
  const room = emptyRoom(width, depth, onBoard)
  return {
    ...room,
    walls: {
      sprite: sprite.hung ? room.walls.sprite : { size: [width, depth], height: sprite.height, draw() {} },
      alongX: sprite.hung && facing === 'SW' ? hung : [],
      alongY: sprite.hung && facing === 'SE' ? hung : [],
    },
    furniture: sprite.hung ? [] : [{ x: 0, y: 0, sprite }],
  }
}

function emptyRoom(width: number, depth: number, onBoard: boolean): Room {
  return {
    id: 'sample-piece',
    floor: {
      tiles: Array(depth).fill('.'.repeat(width)),
      draw: onBoard ? cabinFloor(palette.floor.stone) : terminalFloor(palette.floor.sand),
    },
    walls: {
      sprite: onBoard ? cabinWalls(width, depth, palette.wall.cream) : terminalWalls(width, depth, palette.wall.sage),
      alongX: [],
      alongY: [],
    },
    furniture: [],
    decor: [],
    entry: { x: 0, y: 0 },
    doors: [],
    crew: { x: 0, y: 0, facing: 'SW', id: 'nobody' },
  }
}

export const sets = { 'Terminal walls and floor': emptyRoom(4, 4, false), 'Cabin walls and floor': emptyRoom(4, 4, true) }

// Each piece on a bit of floor or wall, in each facing.
export const shown = pieces.map(({ name, sprites }) => ({
  name,
  rooms: Object.entries(sprites).map(([facing, sprite]) => ({ facing, room: show(sprite, facing, /^(cabin|cockpit)/.test(name)) })),
}))
