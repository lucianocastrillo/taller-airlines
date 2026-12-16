import { useState } from 'react'
import styles from '../../crew/CrewCard.module.css'
import { LAPTOP_STATUSES, type LaptopStatus } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { useBoardingPass } from '../../features/boarding-pass/BoardingPass.tsx'
import { Button } from '../../ui/Button.tsx'
import { Icon } from '../../ui/Icon.tsx'
import progress from './LaptopProgress.module.css'

const stageNames: Record<LaptopStatus, string> = {
  preparing: 'Preparing',
  in_transit: 'In transit',
  delivered: 'Delivered',
}

// Where the laptop of the current talent is.
export function LaptopProgress() {
  const { talent } = useBoardingPass()
  const { status, courier, trackingNumber } = talent.laptop
  const current = LAPTOP_STATUSES.indexOf(status)
  const { team, howToReach } = areas.cargo.crew
  return (
    <>
      {talent.steps.cargo === 'blocked' && (
        <section className={progress.blocked}>
          <h3>Your laptop is blocked</h3>
          <p>The {team} team is on it. You can reach them here:</p>
          {howToReach.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
      )}
      <section>
        <h3 className={styles.heading}>Your laptop</h3>
        <ol className={progress.stages}>
          {LAPTOP_STATUSES.map((stage, i) => (
            <li key={stage} aria-current={i === current ? 'step' : undefined}>
              <Icon name={i < current || status === 'delivered' ? 'done' : i === current ? 'in_progress' : 'pending'} />
              {stageNames[stage]}
            </li>
          ))}
        </ol>
      </section>
      {status === 'in_transit' && (
        <section>
          <h3 className={styles.heading}>Tracking</h3>
          {courier && trackingNumber ? (
            <>
              <p>Courier: {courier}</p>
              {/* A new number has not been copied yet. */}
              <TrackingNumber key={trackingNumber} number={trackingNumber} />
            </>
          ) : (
            <p>Tracking coming soon</p>
          )}
        </section>
      )}
    </>
  )
}

function TrackingNumber({ number }: { number: string }) {
  const [message, setMessage] = useState('')
  return (
    <>
      <p>Tracking number: {number}</p>
      <Button onClick={async () => setMessage(await copyNumber(number))}>Copy number</Button> <span role="status">{message}</span>
    </>
  )
}

/** Returns what to tell the person. */
export async function copyNumber(number: string) {
  try {
    await navigator.clipboard.writeText(number)
    return 'Copied'
  } catch {
    // The browser can deny the clipboard.
    return 'Could not copy. Select the number to copy it.'
  }
}
