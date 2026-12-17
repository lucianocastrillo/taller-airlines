import { useState, useSyncExternalStore } from 'react'
import { getNextArea } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { getArea, subscribe } from '../../engine/travel.ts'
import { getOnline, subscribe as subscribeToOnline } from '../../live/live.ts'
import { Button } from '../../ui/Button.tsx'
import { Icon } from '../../ui/Icon.tsx'
import { areaNames, useBoardingPass } from '../boarding-pass/BoardingPass.tsx'
import { AirportMap } from './AirportMap.tsx'
import styles from './Guide.module.css'

// The line on top of the world: where to go next, how many people are online, and the map.
// It is above the room, or in its empty corners when there is space, so it never covers anyone.
export function Guide() {
  const area = useSyncExternalStore(subscribe, getArea, getArea)
  const online = useSyncExternalStore(subscribeToOnline, getOnline, getOnline)
  const { talent } = useBoardingPass()
  const [open, setOpen] = useState(false)
  const next = getNextArea(talent)
  const { name } = areas[area].crew
  let hint = `Next: ${areaNames[next]}. Walk through the glowing door${next === 'cockpit' ? ' and take off' : ''}.`
  if (next === area) hint = next === 'cockpit' ? `Ready for takeoff! Talk to ${name} and take off.` : `Talk to ${name} and win their game.`
  return (
    <div className={styles.guide}>
      <p role="status" className={styles.hint}>
        {hint}
      </p>
      {online && <p className={styles.online}>{online.length} online</p>}
      <Button aria-label="Airport map" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Icon name="map" />
      </Button>
      {open && <AirportMap onClose={() => setOpen(false)} />}
    </div>
  )
}
