import { useState, useSyncExternalStore } from 'react'
import { AREA_IDS } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { getArea, subscribe, travelTo } from '../../engine/travel.ts'
import { Button } from '../../ui/Button.tsx'
import { Panel } from '../../ui/Panel.tsx'
import styles from './SidePanel.module.css'

// The Navigator. On a narrow screen its list starts closed.
export function SidePanel() {
  const current = useSyncExternalStore(subscribe, getArea, getArea)
  const [open, setOpen] = useState(false)
  return (
    <Panel title="Navigator">
      <div className={styles.toggle}>
        <Button aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide areas' : 'Show areas'}
        </Button>
      </div>
      <ol className={styles.areas} data-open={open}>
        {AREA_IDS.map((id) => (
          <li key={id}>
            <Button aria-current={id === current ? 'location' : undefined} onClick={() => travelTo(id)}>
              {areas[id].name}
            </Button>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
