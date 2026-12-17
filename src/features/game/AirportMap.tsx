import { useSyncExternalStore } from 'react'
import { airportMap } from '../../art/pictures/airportMap.ts'
import { AREA_IDS, STEP_IDS, type AreaId } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { getArea, subscribe, travelTo } from '../../engine/travel.ts'
import { getOnline, subscribe as subscribeToOnline } from '../../live/live.ts'
import { Dialog } from '../../ui/Dialog.tsx'
import { Icon } from '../../ui/Icon.tsx'
import { useBoardingPass } from '../boarding-pass/BoardingPass.tsx'
import { Stamp } from '../boarding-pass/Stamps.tsx'
import { Art } from '../minigames/Art.tsx'
import styles from './AirportMap.module.css'

// The six areas on a drawing of the airport. Each is a button over its room, and choosing one goes there.
export function AirportMap({ onClose }: { onClose: () => void }) {
  const current = useSyncExternalStore(subscribe, getArea, getArea)
  const online = useSyncExternalStore(subscribeToOnline, getOnline, getOnline)
  const { stamps } = useBoardingPass()
  const ready = stamps.length === STEP_IDS.length

  function choose(id: AreaId) {
    onClose()
    travelTo(id)
  }

  return (
    <Dialog title="Airport map" onClose={onClose}>
      <div className={styles.map}>
        <Art {...airportMap} />
        <ol>
          {AREA_IDS.map((id) => {
            const { x, y, width, height } = airportMap.rooms[id]
            const people = online?.filter(({ area }) => area === id).length
            const stamped = id !== 'cockpit' && stamps.includes(id)
            return (
              <li key={id}>
                <button
                  type="button"
                  className={styles.area}
                  // Two CSS pixels for each one of the drawing.
                  style={{ left: 2 * x, top: 2 * y, width: 2 * width, height: 2 * height }}
                  aria-current={id === current ? 'location' : undefined}
                  onClick={() => choose(id)}
                >
                  {id === current && <span className={styles.here}>You are here</span>}
                  {id === 'cockpit' ? (
                    <span className={styles.flight}>
                      <Icon name={ready ? 'plane' : 'blocked'} />
                    </span>
                  ) : (
                    <Stamp area={id} stamped={stamped} />
                  )}
                  <span className={styles.name}>{areas[id].name}</span>
                  <span>{id === 'cockpit' ? `Takeoff ${ready ? 'ready' : 'locked'}` : stamped ? 'Stamped' : 'Not stamped'}</span>
                  {people ? <span>{people} online</span> : null}
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </Dialog>
  )
}
