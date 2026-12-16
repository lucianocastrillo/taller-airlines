import { useEffect, useRef } from 'react'
import { defaultLook } from '../avatar/avatar.ts'
import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { sample } from '../rooms/sample.ts'
import { player } from './player.ts'
import type { Character } from './room.ts'
import { runRoom } from './runRoom.ts'
import styles from './World.module.css'

const crewLook = { ...defaultLook, hairStyle: 'bun', top: 'blazer', bottom: 'chinos', shoes: 'loafers', accessory: 'scarf' }
const crew: Character = {
  ...sample.crew,
  ownShadow: true,
  // Half a blink cycle later, so that it does not blink together with the player.
  draw: (context, time) => drawAvatarImage(context, crewLook, sample.crew.facing, 'stand', time + 1800),
}

export function World() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => runRoom(ref.current!, sample, player, [crew]), [])
  return (
    <canvas
      ref={ref}
      className={styles.canvas}
      tabIndex={0}
      // Lets the arrow keys through when a screen reader is on.
      role="application"
      aria-label="Room. Click a tile or use the arrow keys to walk."
    />
  )
}
