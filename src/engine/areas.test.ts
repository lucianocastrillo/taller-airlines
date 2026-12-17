import { expect, test } from 'vitest'
import { AREA_IDS } from '../data/talents.ts'
import { areas, leadsTo } from './areas.ts'
import type { AreaId } from './room.ts'

test('each area has its own room, and each door has one back', () => {
  for (const id of AREA_IDS) {
    const { room } = areas[id]
    expect(room.id).toBe(id)
    for (const { to } of room.doors) {
      expect(areas[to].room.doors.filter((door) => door.to === id), `from ${to} back to ${id}`).toHaveLength(1)
    }
  }
})

// That every door of a room can be walked to from the others is checked in rooms.test.ts.
test.each(AREA_IDS)('from %s every other area is reached through the doors', (start) => {
  const reached = new Set<AreaId>([start])
  for (const id of reached) for (const { to } of areas[id].room.doors) reached.add(to)
  expect([...reached].toSorted()).toEqual([...AREA_IDS].toSorted())
})

test.each(AREA_IDS)('from any area, one door at a time is on the way to %s', (target) => {
  for (const start of AREA_IDS) {
    let id = start
    for (let i = 0; id !== target; i++) {
      const onTheWay = areas[id].room.doors.filter(({ to }) => leadsTo(target, id, to))
      expect(onTheWay, `from ${id}`).toHaveLength(1)
      expect(i).toBeLessThan(AREA_IDS.length)
      id = onTheWay[0].to
    }
  }
})
