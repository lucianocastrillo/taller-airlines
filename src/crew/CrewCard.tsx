import { useEffect, useState } from 'react'
import { STEP_IDS, type StepId } from '../data/talents.ts'
import { areas } from '../engine/areas.ts'
import type { AreaId } from '../engine/room.ts'
import { useBoardingPass } from '../features/boarding-pass/BoardingPass.tsx'
import { Stamp } from '../features/boarding-pass/Stamps.tsx'
import { stampedTakeoff } from '../features/takeoff/takeoff.ts'
import { Button } from '../ui/Button.tsx'
import { Dialog } from '../ui/Dialog.tsx'
import { StatusBadge } from '../ui/StatusBadge.tsx'
import { blockedText } from './crew.ts'
import styles from './CrewCard.module.css'

// When the stamp of the animation is on the paper.
const STAMPED_MS = 400

// The stamp of the area. A new one comes down with an animation, and then a screen reader hears it.
function AreaStamp({ area, isNew, stampsText }: { area: StepId; isNew: boolean; stampsText: string }) {
  const [landed, setLanded] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setLanded(true), STAMPED_MS)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className={styles.stamp}>
      <Stamp area={area} stamped isNew={isNew} />
      {isNew ? <p role="status">{landed && `Stamp collected! ${stampsText}`}</p> : <p>Stamped. {stampsText}</p>}
    </div>
  )
}

// Where the stamps are used.
function StampedTakeoff({ stamps, onClose }: { stamps: StepId[]; onClose: () => void }) {
  const missing = STEP_IDS.filter((area) => !stamps.includes(area))
  return (
    <section>
      <h3 className={styles.heading}>Your takeoff</h3>
      {missing.length > 0 ? (
        <p>To take off you still need the stamps of: {missing.map((area) => areas[area].name).join(', ')}.</p>
      ) : (
        <>
          <p>You have all 5 stamps. Ready when you are!</p>
          <Button
            onClick={() => {
              onClose()
              stampedTakeoff()
            }}
          >
            Take off
          </Button>
        </>
      )}
    </section>
  )
}

// What the team of an area does, how to reach it and how the current talent's step is going.
export function CrewCard({ area, newStamp = false, onClose }: { area: AreaId; newStamp?: boolean; onClose: () => void }) {
  const { talent, stamps, stampsText, flightText } = useBoardingPass()
  const { crew } = areas[area]
  const { name, team, whatWeDo, Extra } = crew
  return (
    <Dialog title={name} onClose={onClose}>
      <p>{team}</p>
      {area === 'cockpit' && <StampedTakeoff stamps={stamps} onClose={onClose} />}
      {area !== 'cockpit' && stamps.includes(area) && <AreaStamp area={area} isNew={newStamp} stampsText={stampsText} />}
      <section>
        <h3 className={styles.heading}>{area === 'cockpit' ? 'Your flight' : 'Your status'}</h3>
        {area === 'cockpit' ? <p>{flightText}</p> : <StatusBadge status={talent.steps[area]} />}
        {area !== 'cockpit' && talent.steps[area] === 'blocked' && <p className={styles.blocked}>{blockedText(crew)}</p>}
      </section>
      <section>
        <h3 className={styles.heading}>What we do for you</h3>
        <p>{whatWeDo}</p>
      </section>
      <section>
        <h3 className={styles.heading}>How to reach us</h3>
        <p>Ask your Onboarding Specialist or find the team in Taller's Slack.</p>
      </section>
      {Extra && <Extra />}
    </Dialog>
  )
}
