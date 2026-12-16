import { beforeEach, expect, test, vi } from 'vitest'
import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { AREA_IDS } from '../data/talents.ts'
import { areas } from '../engine/areas.ts'
import { player } from '../engine/player.ts'
import { getPhase } from '../engine/travel.ts'
import { createCrewMember, onTalk, talkTo, type CrewMember } from './crewMember.ts'

vi.mock('../avatar/avatarImage.ts', () => ({ drawAvatarImage: vi.fn() }))
vi.mock('../engine/travel.ts', () => ({ getPhase: vi.fn() }))

const { room } = areas.gate
const talked = vi.fn()
onTalk(talked)

beforeEach(() => {
  talked.mockClear()
  vi.mocked(getPhase).mockReturnValue(null)
  player.enter(room, room.entry, 'SW')
})

const drawn = (member: CrewMember, time: number) => {
  member.draw({} as CanvasRenderingContext2D, time)
  const [, look, facing, action, at] = vi.mocked(drawAvatarImage).mock.lastCall!
  return { look, facing, action, time: at }
}
const arrive = () => {
  while (player.destination) player.advance(100)
}

test.each(AREA_IDS)('the crew member of %s stands at the crew spot in the uniform of the area', (area) => {
  const member = createCrewMember(area)
  const { x, y, facing } = areas[area].room.crew
  expect(member).toMatchObject({ x, y, facing })
  expect(drawn(member, 0).look.uniform).toBe(area)
})

test('it waves from the moment the room is in view', () => {
  const member = createCrewMember('gate')
  vi.mocked(getPhase).mockReturnValue('uncovering')
  expect(drawn(member, 5000).action).toBe('stand')
  vi.mocked(getPhase).mockReturnValue(null)
  expect(drawn(member, 5200)).toMatchObject({ action: 'wave', time: 0 })
  expect(drawn(member, 5600)).toMatchObject({ action: 'wave', time: 400 })
})

test('with reduced motion it stands', () => {
  const member = createCrewMember('gate')
  drawn(member, 0)
  expect(drawn(member, 0).action).toBe('stand')
})

test('the talent walks next to it, both face each other, and then they talk', async () => {
  const member = createCrewMember('gate')
  for (const [x, y, talentFacing, crewFacing] of [
    [member.x + 3, member.y, 'NW', 'SE'],
    [member.x - 2, member.y, 'SE', 'NW'],
    [member.x, member.y + 3, 'NE', 'SW'],
    [member.x, member.y - 2, 'SW', 'NE'],
  ] as const) {
    talked.mockClear()
    player.enter(room, { x, y }, 'SW')
    const talk = talkTo(member)
    expect(talked).not.toHaveBeenCalled()
    arrive()
    await talk
    expect(Math.abs(player.x - member.x) + Math.abs(player.y - member.y)).toBe(1)
    expect([player.facing, member.facing]).toEqual([talentFacing, crewFacing])
    expect(talked.mock.calls).toEqual([['gate']])
  }
})

test('without a free tile to reach beside it, they talk from where the talent is', async () => {
  const member = createCrewMember('gate')
  const tiles = room.floor.tiles.map((row, y) =>
    [...row].map((tile, x) => (Math.abs(x - member.x) + Math.abs(y - member.y) === 1 ? 'x' : tile)).join(''),
  )
  player.enter({ ...room, floor: { ...room.floor, tiles } }, room.entry, 'SW')
  await talkTo(member)
  expect(player).toMatchObject(room.entry)
  expect(talked.mock.calls).toEqual([['gate']])
})

test('walking somewhere else on the way, or a transition, cancels the talk', async () => {
  const member = createCrewMember('gate')
  player.enter(room, { x: member.x + 3, y: member.y }, 'SW')
  const talk = talkTo(member)
  player.walkTo(room.entry)
  arrive()
  await talk
  vi.mocked(getPhase).mockReturnValue('covering')
  await talkTo(member)
  expect(talked).not.toHaveBeenCalled()
})
