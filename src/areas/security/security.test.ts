import { expect, test } from 'vitest'
import { inspectionBelt } from '../../art/inspectionBelt.ts'
import { securityArch } from '../../art/securityArch.ts'
import { characterBox, depthOrder, furnitureBox } from '../../engine/iso.ts'
import type { Tile } from '../../engine/room.ts'
import { findRoute, sameTile } from '../../engine/route.ts'
import { security as room } from '../../rooms/security.ts'

const UNDER_ARCH = { x: 3, y: 4 }
const [checkInDoor, gateDoor] = room.doors
const routeTo = (from: Tile, to: Tile) => findRoute(room, from, (tile) => sameTile(tile, to))
const freeTiles = room.floor.tiles.flatMap((row, y) =>
  [...row].flatMap((tile, x) => (tile === '.' && !sameTile(room.crew, { x, y }) ? [{ x, y }] : [])),
)

test('every free tile, every door and the crew member are reached on foot from the entry', () => {
  for (const tile of freeTiles) expect(routeTo(room.entry, tile), `${tile.x}, ${tile.y}`).not.toBeNull()
  const beside = ({ x, y }: Tile) => Math.abs(x - room.crew.x) + Math.abs(y - room.crew.y) === 1
  expect(findRoute(room, room.entry, beside)).not.toBeNull()
})

test('the way between the doors, and from the entry to the gate, goes through the arch', () => {
  for (const [from, to] of [[checkInDoor, gateDoor], [gateDoor, checkInDoor], [room.entry, gateDoor]]) {
    expect(routeTo(from, to)).toContainEqual(UNDER_ARCH)
  }
})

// Which parts of a piece are drawn over the avatar, with everything else of the room in place.
function covering(avatar: Tile, sprite: object) {
  const items = [
    ...[...room.furniture, ...room.decor].flatMap((item) => [
      { sprite: item.sprite, part: 'back', box: furnitureBox(item) },
      ...(item.sprite.drawFront ? [{ sprite: item.sprite, part: 'front', box: furnitureBox(item, true) }] : []),
    ]),
    { sprite: null, part: 'avatar', box: characterBox(avatar) },
  ]
  const order = depthOrder(items)
  return order.slice(order.findIndex(({ part }) => part === 'avatar')).flatMap((item) => (item.sprite === sprite ? [item.part] : []))
}

test('the arch covers who comes to it, goes around who is under it and is behind who is past it', () => {
  for (const x of [1, 2, 2.4]) expect(covering({ x, y: 4 }, securityArch), `at ${x}`).toEqual(['back', 'front'])
  for (const x of [2.55, 2.75, 3, 3.25, 3.45]) expect(covering({ x, y: 4 }, securityArch), `at ${x}`).toEqual(['front'])
  for (const x of [3.55, 4, 5]) expect(covering({ x, y: 4 }, securityArch), `at ${x}`).toEqual([])
})

test('the belt covers who is behind it, on every free tile around it', () => {
  const { x: start, y: row } = room.furniture.find(({ sprite }) => sprite === inspectionBelt)!
  const end = start + inspectionBelt.size[0]
  const around = freeTiles.filter(({ x, y }) => x >= start - 1 && x <= end && Math.abs(y - row) <= 1)
  expect(around.length).toBeGreaterThan(10)
  for (const { x, y } of around) {
    // Past its near end nobody overlaps it from the row behind.
    if (x === end && y < row) continue
    expect(covering({ x, y }, inspectionBelt), `${x}, ${y}`).toEqual(y < row ? ['back'] : [])
  }
})
