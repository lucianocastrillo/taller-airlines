import { useRef, useState, useSyncExternalStore } from 'react'
import { AREA_IDS, STEP_IDS, type AreaId } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { getArea, subscribe, travelTo } from '../../engine/travel.ts'
import { getOnline, subscribe as subscribeToOnline } from '../../live/live.ts'
import { Button } from '../../ui/Button.tsx'
import { Icon } from '../../ui/Icon.tsx'
import { Panel } from '../../ui/Panel.tsx'
import { useBoardingPass } from '../boarding-pass/BoardingPass.tsx'
import styles from './SidePanel.module.css'

// The Navigator. On a narrow screen its list starts closed, and closes again on a choice to leave the room in view.
export function SidePanel() {
  const current = useSyncExternalStore(subscribe, getArea, getArea)
  const { stamps } = useBoardingPass()
  const online = useSyncExternalStore(subscribeToOnline, getOnline, getOnline)
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  function choose(id: AreaId) {
    travelTo(id)
    setOpen(false)
    // The chosen button hides with the list. Where the list is always open there is no toggle, and this does nothing.
    toggle.current!.focus()
  }

  function stateOf(id: AreaId) {
    if (id === 'cockpit') return stamps.length < STEP_IDS.length ? 'Takeoff locked' : 'Takeoff ready'
    return stamps.includes(id) ? 'Stamped' : 'Not stamped'
  }

  return (
    <Panel title="Navigator">
      <div className={styles.toggle}>
        <Button ref={toggle} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide areas' : 'Show areas'}
        </Button>
      </div>
      <ol className={styles.areas} data-open={open}>
        {AREA_IDS.map((id) => {
          const people = online?.filter(({ area }) => area === id).length
          const state = stateOf(id)
          return (
            <li key={id}>
              <Button
                aria-current={id === current ? 'location' : undefined}
                aria-label={people ? `${areas[id].name}, ${state}, ${people} here` : undefined}
                onClick={() => choose(id)}
              >
                {areas[id].name}{' '}
                <span className={styles.state}>
                  {['Stamped', 'Takeoff ready'].includes(state) && <Icon name="done" />}
                  {state}
                </span>
                {people ? <span className={styles.people}>{people}</span> : null}
              </Button>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
