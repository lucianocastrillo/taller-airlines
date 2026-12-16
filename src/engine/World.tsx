import { useEffect, useRef } from 'react'
import { person } from '../art/person.ts'
import { sample } from '../rooms/sample.ts'
import { palette } from '../ui/palette.ts'
import { runRoom } from './runRoom.ts'
import styles from './World.module.css'

// Until there is a player and a crew, two people stand in front of and behind the desk.
const player = { x: 4, y: 6, ...person(palette.clothes.coral) }
const crew = { ...sample.crew, ...person(palette.clothes.navy) }

export function World() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => runRoom(ref.current!, sample, [player, crew], player), [])
  return <canvas ref={ref} className={styles.canvas} />
}
