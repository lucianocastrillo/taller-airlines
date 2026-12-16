import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { areas } from '../engine/areas.ts'
import { player } from '../engine/player.ts'
import type { AreaId, Character, Facing } from '../engine/room.ts'
import { facingTo } from '../engine/route.ts'
import { getPhase } from '../engine/travel.ts'

export type CrewMember = Character & { area: AreaId; facing: Facing }

// The crew member of an area, at the crew spot of its room. Create it when the talent enters: it waves once the room is in view.
export function createCrewMember(area: AreaId): CrewMember {
  const { crew, room } = areas[area]
  const look = { ...crew.look, uniform: area }
  let wavedAt: number | undefined
  const member: CrewMember = {
    area,
    x: room.crew.x,
    y: room.crew.y,
    facing: room.crew.facing,
    ownShadow: true,
    draw(context, time) {
      if (!getPhase()) wavedAt ??= time
      // Reduced motion holds the time at 0, which would leave the wave half way.
      const action = time && wavedAt !== undefined ? 'wave' : 'stand'
      drawAvatarImage(context, look, member.facing, action, time - (wavedAt ?? 0))
    },
  }
  return member
}

const listeners = new Set<(area: AreaId) => void>()

/** Calls the listener when the talent starts talking to the crew member of an area. Returns the function that stops it. */
export function onTalk(listener: (area: AreaId) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Walks up to the crew member and starts talking. Without a way to get there, they talk from where they are. */
export async function talkTo(member: CrewMember) {
  if (getPhase()) return
  const result = await player.walkNextTo(member)
  if (result === 'replaced') return
  if (result === 'arrived') {
    player.facing = facingTo(player.tile, member)
    member.facing = facingTo(member, player.tile)
  }
  listeners.forEach((listener) => listener(member.area))
}
