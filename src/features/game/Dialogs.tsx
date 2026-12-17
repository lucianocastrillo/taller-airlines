import { useEffect, useState, useSyncExternalStore } from 'react'
import { CrewCard } from '../../crew/CrewCard.tsx'
import { onTalk } from '../../crew/crewMember.ts'
import { getCurrentTalent, setStep, STEP_IDS } from '../../data/talents.ts'
import type { AreaId } from '../../engine/room.ts'
import { useBoardingPass } from '../boarding-pass/BoardingPass.tsx'
import { getPlaying, subscribe } from '../takeoff/takeoff.ts'
import { MissionCard } from './MissionCard.tsx'

// Place for the dialogs over the game: the mission card on entering, and the crew card. Use the shared Dialog.
export function Dialogs({ fromEntry }: { fromEntry: boolean }) {
  const { stamps } = useBoardingPass()
  const playing = useSyncExternalStore(subscribe, getPlaying, getPlaying)
  const [mission, setMission] = useState(fromEntry)
  const [talk, setTalk] = useState<{ area: AreaId; newStamp: boolean } | null>(null)
  useEffect(
    () =>
      onTalk((area) => {
        const { id, steps } = getCurrentTalent()
        const newStamp = area !== 'cockpit' && steps[area] !== 'done'
        if (newStamp) setStep(id, area, 'done')
        setTalk({ area, newStamp })
      }),
    [],
  )
  // A flight that takes off by itself goes first, also when the last stamp clears it.
  if (playing) return null
  if (mission && stamps.length < STEP_IDS.length) return <MissionCard onClose={() => setMission(false)} />
  return talk && <CrewCard area={talk.area} newStamp={talk.newStamp} onClose={() => setTalk(null)} />
}
