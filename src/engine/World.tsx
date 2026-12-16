import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { defaultLook } from '../avatar/avatar.ts'
import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { areas } from './areas.ts'
import { player } from './player.ts'
import type { Character, Room } from './room.ts'
import { runRoom } from './runRoom.ts'
import { COVER_MS, getArea, getPhase, subscribe } from './travel.ts'
import styles from './World.module.css'

const crewLook = { ...defaultLook, hairStyle: 'bun', top: 'blazer', bottom: 'chinos', shoes: 'loafers', accessory: 'scarf' }

function crewOf({ crew }: Room): Character {
  return {
    ...crew,
    ownShadow: true,
    // Half a blink cycle later, so that it does not blink together with the player.
    draw: (context, time) => drawAvatarImage(context, crewLook, crew.facing, 'stand', time + 1800),
  }
}

export function World() {
  const ref = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const area = useSyncExternalStore(subscribe, getArea)
  const phase = useSyncExternalStore(subscribe, getPhase)
  const { name, room } = areas[area]
  // Before the next frame, which would draw the player of the new room in the old one.
  useLayoutEffect(
    () => runRoom(ref.current!, room, player, [crewOf(room)], [...labels.current!.children] as HTMLElement[]),
    [room],
  )
  return (
    <>
      <canvas
        ref={ref}
        className={styles.canvas}
        tabIndex={0}
        // Lets the arrow keys through when a screen reader is on.
        role="application"
        aria-label={`${name}. Click a tile or use the arrow keys to walk.`}
      />
      <div ref={labels}>
        {room.doors.map(({ to }) => (
          <span key={to} className={styles.doorLabel}>
            {areas[to].name}
          </span>
        ))}
      </div>
      {phase && <div className={`${styles.cover} ${styles[phase]}`} style={{ animationDuration: `${COVER_MS}ms` }} />}
    </>
  )
}
