import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  getCurrentTalent,
  getFlightState,
  STEP_IDS,
  subscribe,
  type AreaId,
  type FlightState,
  type LaptopStatus,
  type StepId,
  type Talent,
} from '../../data/talents.ts'
import { Icon } from '../../ui/Icon.tsx'
import { Panel } from '../../ui/Panel.tsx'
import { ProgressBar } from '../../ui/ProgressBar.tsx'
import { StatusBadge } from '../../ui/StatusBadge.tsx'
import styles from './BoardingPass.module.css'
import { StampPlaces } from './Stamps.tsx'

export const stepNames: Record<StepId, string> = {
  'check-in': 'Check-in',
  security: 'Security',
  gate: 'Gate',
  cargo: 'Cargo',
  galley: 'Galley',
}

// Short, as on the signs of the rooms.
export const areaNames: Record<AreaId, string> = { ...stepNames, cockpit: 'Cockpit' }

export const flightTexts: Record<FlightState, string> = {
  boarding: 'Boarding',
  ready: 'Ready for takeoff',
  holding: 'Holding for clearance',
  // Same words as ready: what changes is that the start date has arrived.
  cleared: 'Ready for takeoff',
  departed: 'Departed',
}

export const laptopTexts: Record<LaptopStatus, string> = {
  preparing: 'Preparing',
  in_transit: 'In transit',
  delivered: 'Delivered',
}

// Nothing announces that the start date arrives, so the state is read again every second.
function subscribeToTime(onChange: () => void) {
  const timer = setInterval(onChange, 1000)
  return () => clearInterval(timer)
}

/** The state of a flight in words, which also changes by itself on the start date. */
export function useFlightText(talent: Talent) {
  const read = () => flightTexts[getFlightState(talent)]
  return useSyncExternalStore(subscribeToTime, read, read)
}

/** What the pass and its compact version say about the current talent, always up to date. */
export function useBoardingPass() {
  const talent = useSyncExternalStore(subscribe, getCurrentTalent, getCurrentTalent)
  // A stamp is a step that is done.
  const stamps = STEP_IDS.filter((step) => talent.steps[step] === 'done')
  const done = stamps.length
  return {
    talent,
    stamps,
    stampsText: `${done} of ${STEP_IDS.length} stamps`,
    done,
    progressText: `${done} of ${STEP_IDS.length} steps done`,
    flightText: useFlightText(talent),
  }
}

export function formatStartDate(startDate: Talent['startDate']) {
  // With a time, the day is read as local. Without it, as UTC, which is the day before in the Americas.
  return new Date(`${startDate}T00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
}

function readArgentinaTime() {
  const time = new Date().toLocaleTimeString('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  return `${time} ART`
}

function ArgentinaTime() {
  const [time, setTime] = useState(readArgentinaTime)
  useEffect(() => {
    const timer = setInterval(() => setTime(readArgentinaTime()), 1000)
    return () => clearInterval(timer)
  }, [])
  return time
}

// The pass of the current talent, for any screen.
export function BoardingPass() {
  const { talent, stamps, stampsText, done, progressText, flightText } = useBoardingPass()
  return (
    <Panel title="Boarding pass">
      <div className={styles.pass}>
        <p className={styles.airline}>
          {/* The name beside it is its text alternative. */}
          <img src={`${import.meta.env.BASE_URL}brand/taller-mark-color.svg`} alt="" height={24} />
          Taller Airlines
          <Icon name="plane" />
        </p>
        <dl className={styles.details}>
          <div className={styles.wide}>
            <dt>Passenger</dt>
            <dd>{talent.name}</dd>
          </div>
          <div className={styles.wide}>
            <dt>Role</dt>
            <dd>{talent.role}</dd>
          </div>
          <div>
            <dt>Destination</dt>
            <dd>{talent.destination}</dd>
          </div>
          <div>
            <dt>Time in Argentina</dt>
            <dd>
              <ArgentinaTime />
            </dd>
          </div>
          <div>
            <dt>Your first day at Taller</dt>
            <dd>{formatStartDate(talent.startDate)}</dd>
          </div>
          <div>
            <dt>Flight</dt>
            <dd>{flightText}</dd>
          </div>
        </dl>
        <div className={styles.tearLine} />
        <ProgressBar label="Steps" value={done} max={STEP_IDS.length} text={progressText} />
        <ul className={styles.steps}>
          {STEP_IDS.map((step) => (
            <li key={step}>
              {stepNames[step]}
              <StatusBadge status={talent.steps[step]} />
            </li>
          ))}
        </ul>
        <div className={styles.tearLine} />
        <p>{stampsText}</p>
        <StampPlaces stamps={stamps} />
      </div>
    </Panel>
  )
}
