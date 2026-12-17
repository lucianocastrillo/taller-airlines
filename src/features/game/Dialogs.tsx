import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { CrewCard } from '../../crew/CrewCard.tsx'
import { onTalk } from '../../crew/crewMember.ts'
import { getCurrentTalent, getFlightState, getMissingSteps, markTakeoffPlayed, setStep, STEP_IDS, type StepId } from '../../data/talents.ts'
import type { AreaId } from '../../engine/room.ts'
import { useBoardingPass } from '../boarding-pass/BoardingPass.tsx'
import { Celebration } from '../minigames/Celebration.tsx'
import { miniGames } from '../minigames/MiniGame.tsx'
import { getPlaying, stampedTakeoff, subscribe } from '../takeoff/takeoff.ts'
import { MissionCard } from './MissionCard.tsx'

type Talk = { kind: 'card'; area: AreaId } | { kind: 'game' | 'won'; area: StepId }

// Place for the dialogs over the game: the mission card on entering, the mini-game that earns a stamp, its celebration
// and the crew card. Use the shared Dialog.
export function Dialogs({ fromEntry }: { fromEntry: boolean }) {
  const { stamps } = useBoardingPass()
  const playing = useSyncExternalStore(subscribe, getPlaying, getPlaying)
  const [mission, setMission] = useState(fromEntry)
  const [talk, setTalk] = useState<Talk | null>(null)
  const shown = useRef(talk)
  if (!playing) shown.current = talk
  useEffect(
    () =>
      onTalk((area) => {
        const earnsStamp = area !== 'cockpit' && getCurrentTalent().steps[area] !== 'done'
        setTalk(earnsStamp ? { kind: 'game', area } : { kind: 'card', area })
      }),
    [],
  )
  const area = talk?.area
  const win = useCallback(() => {
    if (!area || area === 'cockpit') return
    const talent = getCurrentTalent()
    // Its takeoff comes after the celebration, so on the start date the flight must not take off by itself too.
    if (getMissingSteps(talent).join() === area && getFlightState(talent) === 'holding') markTakeoffPlayed(talent.id)
    setStep(talent.id, area, 'done')
    setTalk({ kind: 'won', area })
  }, [area])
  // A flight that takes off by itself goes first. The shared one leaves what was open as it was, and what opens later waits.
  if (playing && (!playing.others || talk !== shown.current)) return null
  if (mission && stamps.length < STEP_IDS.length) return <MissionCard onClose={() => setMission(false)} />
  if (!talk) return null
  const close = () => setTalk(null)
  if (talk.kind === 'card') return <CrewCard area={talk.area} onClose={close} />
  if (talk.kind === 'won') {
    const finish = () => {
      close()
      if (stamps.length === STEP_IDS.length) stampedTakeoff()
    }
    return <Celebration area={talk.area} onClose={finish} />
  }
  const MiniGame = miniGames[talk.area]
  return <MiniGame onWin={win} onClose={close} />
}
