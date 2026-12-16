import { useEffect, useState } from 'react'
import { CrewCard } from '../../crew/CrewCard.tsx'
import { onTalk } from '../../crew/crewMember.ts'
import type { AreaId } from '../../engine/room.ts'

// Place for the dialogs over the game, such as the crew card. Use the shared Dialog.
export function Dialogs() {
  const [talkingIn, setTalkingIn] = useState<AreaId | null>(null)
  useEffect(() => onTalk(setTalkingIn), [])
  return talkingIn && <CrewCard area={talkingIn} onClose={() => setTalkingIn(null)} />
}
