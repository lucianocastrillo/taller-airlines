import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  getFlightState,
  getTalents,
  LAPTOP_STATUSES,
  resetDemo,
  setCurrentTalent,
  setLaptop,
  setStep,
  STEP_IDS,
  STEP_STATUSES,
  subscribe,
  type Laptop,
  type LaptopStatus,
  type StepStatus,
  type Talent,
} from '../../data/talents.ts'
import { Button } from '../../ui/Button.tsx'
import { Dialog } from '../../ui/Dialog.tsx'
import { Dropdown } from '../../ui/Dropdown.tsx'
import { Panel } from '../../ui/Panel.tsx'
import { statuses } from '../../ui/StatusBadge.tsx'
import { TextField } from '../../ui/TextField.tsx'
import page from '../../ui/page.module.css'
import { flightTexts, formatStartDate, stepNames } from '../boarding-pass/BoardingPass.tsx'
import styles from './StaffScreen.module.css'

const laptopTexts: Record<LaptopStatus, string> = {
  preparing: 'Preparing',
  in_transit: 'In transit',
  delivered: 'Delivered',
}

function missingText({ status, courier, trackingNumber }: Laptop) {
  if (status !== 'in_transit') return
  const missing = [!courier.trim() && 'courier', !trackingNumber.trim() && 'tracking number'].filter(Boolean)
  if (missing.length > 0) return `Missing ${missing.join(' and ')}`
}

function TalentRow({ talent, onSaved }: { talent: Talent; onSaved: () => void }) {
  const { id, name, steps, laptop } = talent
  const missing = missingText(laptop)
  const changeLaptop = (changes: Partial<Laptop>) => {
    setLaptop(id, changes)
    onSaved()
  }
  const chooseTalent = () => setCurrentTalent(id)

  return (
    <tr>
      <th scope="row">{name}</th>
      <td data-label="Role">{talent.role}</td>
      <td data-label="Start date">{formatStartDate(talent.startDate)}</td>
      <td data-label="Flight">{flightTexts[getFlightState(talent)]}</td>
      <td>
        <div className={styles.fields}>
          {STEP_IDS.map((step) => (
            <Dropdown
              key={step}
              label={stepNames[step]}
              aria-label={`${stepNames[step]}, ${name}`}
              value={steps[step]}
              onChange={(event) => {
                setStep(id, step, event.target.value as StepStatus)
                onSaved()
              }}
            >
              {STEP_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {statuses[status].text}
                </option>
              ))}
            </Dropdown>
          ))}
        </div>
      </td>
      <td>
        <div className={styles.fields}>
          <Dropdown
            label="Laptop"
            aria-label={`Laptop, ${name}`}
            value={laptop.status}
            onChange={(event) => changeLaptop({ status: event.target.value as LaptopStatus })}
          >
            {LAPTOP_STATUSES.map((status) => (
              <option key={status} value={status}>
                {laptopTexts[status]}
              </option>
            ))}
          </Dropdown>
          <TextField
            label="Courier"
            aria-label={`Courier, ${name}`}
            value={laptop.courier}
            onChange={(event) => changeLaptop({ courier: event.target.value })}
          />
          <TextField
            label="Tracking number"
            aria-label={`Tracking number, ${name}`}
            value={laptop.trackingNumber}
            onChange={(event) => changeLaptop({ trackingNumber: event.target.value })}
          />
        </div>
        {missing && <p className={styles.missing}>{missing}</p>}
      </td>
      <td>
        {/* The auxiliary click is the middle button, which opens the game in a new tab. */}
        <a className={styles.link} href="#/game" onClick={chooseTalent} onAuxClick={chooseTalent}>
          Open the game as {name}
        </a>
      </td>
    </tr>
  )
}

export function StaffScreen() {
  const talents = useSyncExternalStore(subscribe, getTalents, getTalents)
  const [confirmingReset, setConfirmingReset] = useState(false)
  // An object, so that a repeated message starts its time on screen again.
  const [notice, setNotice] = useState<{ text: string }>()

  useEffect(() => {
    const timer = setTimeout(() => setNotice(undefined), 2500)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <main className={`${page.page} ${styles.staff}`}>
      <a className={styles.link} href="#/entry">
        Back to the entry
      </a>
      <h1>Staff</h1>
      <p>This is demo data, saved only in this browser. Please do not enter real people's information.</p>

      <Panel title="Talents">
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Role</th>
              <th scope="col">Start date</th>
              <th scope="col">Flight</th>
              <th scope="col">Steps</th>
              <th scope="col">Laptop</th>
              <th scope="col">Game</th>
            </tr>
          </thead>
          <tbody>
            {talents.map((talent) => (
              <TalentRow
                key={talent.id}
                talent={talent}
                onSaved={() => setNotice({ text: `Saved: ${talent.name}` })}
              />
            ))}
          </tbody>
        </table>
      </Panel>

      <div>
        <Button onClick={() => setConfirmingReset(true)}>Reset demo data</Button>
      </div>
      {confirmingReset && (
        <Dialog title="Reset demo data?" onClose={() => setConfirmingReset(false)}>
          <p>The six original profiles come back, and every change saved in this browser is lost.</p>
          <div className={page.row}>
            <Button onClick={() => setConfirmingReset(false)}>Cancel</Button>
            <Button
              onClick={() => {
                resetDemo()
                setConfirmingReset(false)
                setNotice({ text: 'Demo data reset' })
              }}
            >
              Reset
            </Button>
          </div>
        </Dialog>
      )}

      <div className={styles.notice} role="status">
        {notice && <p>{notice.text}</p>}
      </div>
    </main>
  )
}
