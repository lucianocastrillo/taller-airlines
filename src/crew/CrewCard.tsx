import { areas } from '../engine/areas.ts'
import type { AreaId } from '../engine/room.ts'
import { useBoardingPass } from '../features/boarding-pass/BoardingPass.tsx'
import { Dialog } from '../ui/Dialog.tsx'
import { StatusBadge } from '../ui/StatusBadge.tsx'
import { blockedText } from './crew.ts'
import styles from './CrewCard.module.css'

// What the team of an area does, how to reach it and how the current talent's step is going.
export function CrewCard({ area, onClose }: { area: AreaId; onClose: () => void }) {
  const { talent, flightText } = useBoardingPass()
  const { crew } = areas[area]
  const { name, team, whatWeDo, Extra } = crew
  return (
    <Dialog title={name} onClose={onClose}>
      <p>{team}</p>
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
