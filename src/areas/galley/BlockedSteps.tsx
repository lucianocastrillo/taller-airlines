import { STEP_IDS } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { stepNames, useBoardingPass } from '../../features/boarding-pass/BoardingPass.tsx'
import styles from '../../crew/CrewCard.module.css'

// Which team is on each blocked step. The galley's own is left out: howToReach in crew.ts already says it.
export function BlockedSteps() {
  const { talent } = useBoardingPass()
  const blocked = STEP_IDS.filter((step) => step !== 'galley' && talent.steps[step] === 'blocked')
  return blocked.map((step) => {
    const { team, howToReach } = areas[step].crew
    return (
      <section key={step}>
        <h3 className={styles.heading}>{stepNames[step]} is blocked</h3>
        <p>The {team.replace(/ team$/, '')} team is on it. You can reach them here:</p>
        {howToReach.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>
    )
  })
}
