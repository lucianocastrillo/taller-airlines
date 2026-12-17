import { useEffect, useState, type MouseEvent } from 'react'
import crewCard from '../../crew/CrewCard.module.css'
import { getMissingSteps, type StepId } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { flightTexts, stepNames, useBoardingPass } from '../../features/boarding-pass/BoardingPass.tsx'
import { Button } from '../../ui/Button.tsx'
import { StatusBadge } from '../../ui/StatusBadge.tsx'
import { readFlight } from './flight.ts'
import styles from './FlightStatus.module.css'

async function goTo(step: StepId, { currentTarget }: MouseEvent) {
  // Closes the card as Escape does: it gives its content no other way.
  currentTarget.closest('dialog')!.dispatchEvent(new Event('cancel'))
  // Not imported above: travel.ts reads the areas as it loads, and the areas load this file first.
  const { travelTo } = await import('../../engine/travel.ts')
  travelTo(step)
}

// The countdown and the flight state, and what is missing when they hold the flight.
export function FlightStatus() {
  const { talent } = useBoardingPass()
  // Nothing announces that time goes by.
  const [, setTicks] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTicks((ticks) => ticks + 1), 1000)
    return () => clearInterval(timer)
  }, [])
  const { state, countdown } = readFlight(talent)
  return (
    <section>
      <h3 className={crewCard.heading}>Countdown to your first day</h3>
      <div className={styles.screen}>
        {countdown && <p className={styles.countdown}>{countdown}</p>}
        <p>{flightTexts[state]}</p>
        {state === 'departed' && <p>Welcome aboard</p>}
      </div>
      {state === 'holding' && (
        <>
          <p>Your start date is here, but we cannot take off until these steps are done:</p>
          <ul className={styles.missing}>
            {getMissingSteps(talent).map((step) => (
              <li key={step}>
                {stepNames[step]}
                <StatusBadge status={talent.steps[step]} />
                <Button aria-label={`Go to ${areas[step].name}`} onClick={(event) => goTo(step, event)}>
                  Go there
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
