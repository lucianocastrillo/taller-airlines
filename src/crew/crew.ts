import type { ComponentType } from 'react'
import type { AvatarLook } from '../avatar/avatar.ts'

// What each area says about its crew member, in src/areas/<area>/crew.ts. The site is public: invent every name.
export type Crew = {
  name: string
  // The uniform of the area goes over it, so only the skin and the hair show.
  look: Pick<AvatarLook, 'skin' | 'hairStyle' | 'hairColor'>
  team: string
  whatWeDo: string
  // More content at the end of the card, such as a tracking number. It takes no props: it reads the current talent by itself.
  Extra?: ComponentType
}

/** What a card says about a blocked step, the same for every team. */
export function blockedText({ team }: Crew) {
  // A team can have its task in brackets after its name.
  return `The ${team.replace(/ \(.*\)/, '')} team is on it. See "How to reach us" on this card.`
}
