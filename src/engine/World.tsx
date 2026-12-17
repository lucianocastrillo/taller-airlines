import { useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { createCrewMember, talkTo } from '../crew/crewMember.ts'
import { getCurrentTalent, getNextArea, subscribe as subscribeToTalents } from '../data/talents.ts'
import { areaNames } from '../features/boarding-pass/BoardingPass.tsx'
import { SpeechBubbles } from '../features/chat/SpeechBubbles.tsx'
import { advancePeople, getPeople, subscribe as subscribeToPeople } from '../live/people.ts'
import { Icon } from '../ui/Icon.tsx'
import { StatusBadge } from '../ui/StatusBadge.tsx'
import { areas, leadsTo } from './areas.ts'
import { player } from './player.ts'
import { runRoom } from './runRoom.ts'
import { COVER_MS, getArea, getPhase, subscribe } from './travel.ts'
import styles from './World.module.css'

export function World() {
  const ref = useRef<HTMLCanvasElement>(null)
  const signs = useRef<HTMLDivElement>(null)
  const crewButton = useRef<HTMLButtonElement>(null)
  const playerName = useRef<HTMLParagraphElement>(null)
  const bubbles = useRef<HTMLDivElement>(null)
  const area = useSyncExternalStore(subscribe, getArea)
  const phase = useSyncExternalStore(subscribe, getPhase)
  const talent = useSyncExternalStore(subscribeToTalents, getCurrentTalent, getCurrentTalent)
  const people = useSyncExternalStore(subscribeToPeople, getPeople)
  const { name, room, crew } = areas[area]
  const member = useMemo(() => createCrewMember(area), [area])
  // Before the next frame, which would draw the player of the new room in the old one.
  useLayoutEffect(
    () =>
      runRoom(
        ref.current!,
        room,
        player,
        [member],
        [...signs.current!.children] as HTMLElement[],
        crewButton.current!,
        playerName.current!,
        bubbles.current!,
        advancePeople,
      ),
    [room, member],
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
      {/* Before the crew and the doors, so a name never covers what they show. */}
      <div>
        {people.map((person) => (
          <span
            key={person.id}
            ref={(label) => {
              person.label = label
            }}
            className={styles.personName}
          >
            {person.name}
          </span>
        ))}
      </div>
      {/* Over the names of the others, and also before the crew. */}
      <p ref={playerName} className={styles.playerName}>
        {talent.name}
      </p>
      <button
        ref={crewButton}
        type="button"
        className={styles.crew}
        aria-haspopup="dialog"
        aria-label={`Talk to ${crew.name}, ${crew.team}`}
        onClick={() => talkTo(member)}
      >
        <span className={styles.crewStatus}>
          {area === 'cockpit' ? <Icon name="plane" /> : <StatusBadge status={talent.steps[area]} iconOnly />}
        </span>
      </button>
      <div ref={signs}>
        {room.doors.map((door) => (
          <button
            key={door.to}
            type="button"
            className={`${styles.door} ${leadsTo(getNextArea(talent), area, door.to) ? styles.onTheWay : ''}`}
            data-facing={door.facing}
            aria-label={`Go to ${areas[door.to].name}`}
            onClick={() => {
              // The sign goes away with the room, and the arrow keys have to go on working.
              ref.current!.focus({ preventScroll: true })
              if (!getPhase()) player.walkTo(door)
            }}
          >
            {areaNames[door.to]}
            <Icon name="arrow" />
          </button>
        ))}
      </div>
      <SpeechBubbles ref={bubbles} />
      {phase && <div className={`${styles.cover} ${styles[phase]}`} style={{ animationDuration: `${COVER_MS}ms` }} />}
    </>
  )
}
