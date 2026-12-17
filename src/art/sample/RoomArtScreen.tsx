import { useEffect, useRef } from 'react'
import { createRoomDrawer } from '../../engine/drawRoom.ts'
import { viewOf } from '../../engine/iso.ts'
import type { Room } from '../../engine/room.ts'
import { Panel } from '../../ui/Panel.tsx'
import page from '../../ui/page.module.css'
import { sets, shown } from './pieces.ts'
import styles from './RoomArtScreen.module.css'

const noMarks = { pointed: null, destination: null, refused: null }

function RoomCanvas({ label, room }: { label: string; room: Room }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { tiles } = room.floor
  const across = tiles[0].length + tiles.length
  const width = across * 16 + 16
  const height = across * 8 + 16 + room.walls.sprite.height

  useEffect(() => {
    const context = ref.current!.getContext('2d')!
    const drawRoom = createRoomDrawer(room)
    const view = viewOf(room, room.entry, width, height, 2)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let request = requestAnimationFrame(function frame(time) {
      request = requestAnimationFrame(frame)
      drawRoom(context, view, [], noMarks, reducedMotion.matches ? 0 : time)
    })
    return () => cancelAnimationFrame(request)
  }, [room, width, height])

  return (
    <canvas
      ref={ref}
      className={styles.canvas}
      role="img"
      aria-label={label}
      width={width}
      height={height}
      style={{ width: width * 2, height: height * 2 }}
    />
  )
}

export function RoomArtScreen() {
  return (
    <main className={page.page}>
      <h1>Room art</h1>
      <Panel title="Walls and floors">
        <ul className={styles.facings}>
          {Object.entries(sets).map(([name, room]) => (
            <li key={name}>
              <RoomCanvas label={name} room={room} />
              <div>{name}</div>
            </li>
          ))}
        </ul>
      </Panel>
      {shown.map(({ name, rooms }, i) => (
        <Panel key={i} title={name}>
          <ul className={styles.facings}>
            {rooms.map(({ facing, room }) => (
              <li key={facing}>
                <RoomCanvas label={`${name}, ${facing}`} room={room} />
                <div>{facing}</div>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
    </main>
  )
}
