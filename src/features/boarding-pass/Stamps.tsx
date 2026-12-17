import { areaIcons } from '../../art/pictures/areaIcons.ts'
import { STEP_IDS, type StepId } from '../../data/talents.ts'
import { stepNames } from './BoardingPass.tsx'
import styles from './Stamps.module.css'

// The same icons as the signs in the rooms.
const iconOf: Record<StepId, keyof typeof areaIcons> = { 'check-in': 'ticket', security: 'shield', gate: 'plane', cargo: 'crate', galley: 'cup' }

const SIZE = 23
const CENTER = 11

// An inked postmark with the icon of the area, or only its dotted edge when empty.
function isInked(icon: string[], stamped: boolean, x: number, y: number) {
  const radius = Math.hypot(x - CENTER, y - CENTER)
  const onEdge = radius >= 10 && radius < 11.4
  if (!stamped) return radius >= 10.4 && onEdge && (x + y) % 4 < 2
  return onEdge || (radius >= 8 && radius < 8.7) || icon[y - 7]?.[x - 6] === '#'
}

export function Stamp({ area, stamped, isNew }: { area: StepId; stamped: boolean; isNew?: boolean }) {
  const pixels = Array.from({ length: SIZE * SIZE }, (_, i) => [i % SIZE, Math.floor(i / SIZE)])
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={`${styles.stamp} ${stamped ? styles.inked : ''} ${isNew ? styles.isNew : ''}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d={pixels.map(([x, y]) => (isInked(areaIcons[iconOf[area]], stamped, x, y) ? `M${x} ${y}h1v1h-1z` : '')).join('')} />
    </svg>
  )
}

// The five places of the pass, filled or empty. The newest comes down on its place.
export function StampPlaces({ stamps, newest }: { stamps: readonly StepId[]; newest?: StepId }) {
  return (
    <dl className={styles.places}>
      {STEP_IDS.map((area) => {
        const stamped = stamps.includes(area)
        return (
          <div key={area}>
            <dt>{stepNames[area]}</dt>
            <dd>
              <Stamp area={area} stamped={stamped} isNew={area === newest} />
              <span className={styles.state}>{stamped ? 'Stamped' : 'Empty'}</span>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
