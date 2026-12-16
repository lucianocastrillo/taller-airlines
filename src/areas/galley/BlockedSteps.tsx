import { STEP_IDS } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { stepNames, useBoardingPass } from '../../features/boarding-pass/BoardingPass.tsx'
import { blockedText } from '../../crew/crew.ts'
import styles from '../../crew/CrewCard.module.css'

// Which team is on each blocked step. The galley's own is left out: the card already says it.
export function BlockedSteps() {
  const { talent } = useBoardingPass()
  const blocked = STEP_IDS.filter((step) => step !== 'galley' && talent.steps[step] === 'blocked')
  return blocked.map((step) => (
    <section key={step}>
      <h3 className={styles.heading}>{stepNames[step]} is blocked</h3>
      <p>{blockedText(areas[step].crew)}</p>
    </section>
  ))
}
