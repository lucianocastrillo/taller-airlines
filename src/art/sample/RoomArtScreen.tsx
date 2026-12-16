import { useEffect, useRef } from 'react'
import { defaultLook, type AvatarLook } from '../../avatar/avatar.ts'
import { drawAvatarImage } from '../../avatar/avatarImage.ts'
import { createRoomDrawer } from '../../engine/drawRoom.ts'
import { viewOf } from '../../engine/iso.ts'
import type { Character, Facing, Room } from '../../engine/room.ts'
import { sample } from '../../rooms/sample.ts'
import { sampleCabin } from '../../rooms/sampleCabin.ts'
import { Panel } from '../../ui/Panel.tsx'
import page from '../../ui/page.module.css'
import { sets, shown } from './pieces.ts'
import styles from './RoomArtScreen.module.css'

const noMarks = { pointed: null, destination: null, refused: null }

function person(x: number, y: number, facing: Facing, uniform?: AvatarLook['uniform']): Character {
  return {
    x,
    y,
    ownShadow: true,
    draw: (context, time) => drawAvatarImage(context, { ...defaultLook, uniform }, facing, 'stand', time),
  }
}

// Each has someone behind a piece of furniture and someone in front of it.
const rooms = [
  { title: 'Terminal', room: sample, characters: [person(4, 4, 'SW', 'check-in'), person(4, 6, 'NE')] },
  {
    title: 'Cabin',
    room: sampleCabin,
    characters: [person(4, 1, 'SW', 'galley'), person(2, 4, 'SE'), person(4, 4, 'SE'), person(6, 4, 'NW')],
  },
]

function RoomCanvas({ label, room, characters }: { label: string; room: Room; characters?: Character[] }) {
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
      drawRoom(context, view, characters ?? [], noMarks, reducedMotion.matches ? 0 : time)
    })
    return () => cancelAnimationFrame(request)
  }, [room, characters, width, height])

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
      {rooms.map(({ title, room, characters }) => (
        <Panel key={title} title={title}>
          <div className={styles.wide}>
            <RoomCanvas label={`${title} sample room`} room={room} characters={characters} />
          </div>
        </Panel>
      ))}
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
