import { useEffect, useSyncExternalStore, type Ref } from 'react'
import { player } from '../../engine/player.ts'
import { PHRASES } from '../../live/contract.ts'
import { listen } from '../../live/live.ts'
import { getPeople, subscribe as subscribeToPeople } from '../../live/people.ts'
import { clearMessages, getMessages, say, subscribe } from './messages.ts'
import styles from './SpeechBubbles.module.css'

// What is said, over the world. runRoom places the messages of the player above them, and the one of each other person above that person.
export function SpeechBubbles({ ref }: { ref: Ref<HTMLDivElement> }) {
  const messages = useSyncExternalStore(subscribe, getMessages, getMessages)
  const people = useSyncExternalStore(subscribeToPeople, getPeople, getPeople)
  // Only of those in the room, also when the phrase arrived before they did.
  const heard = messages.flatMap(({ id, text, from }) => {
    const person = from && people.find((other) => other.id === from.id && other.visitor.area === from.area)
    return person ? [{ id, text, person }] : []
  })
  useEffect(() => {
    const stop = listen('phrase', ({ id }, { phrase, area }) => say(PHRASES[phrase], { id, area }))
    return () => {
      stop()
      // Whoever comes back to the game can be another talent, who did not say or do this.
      clearMessages()
      player.emote(null)
    }
  }, [])
  return (
    <>
      <div role="log" className={styles.heard}>
        {heard.map(({ id, text, person }) => (
          <p key={id}>
            {person.name}: {text}
          </p>
        ))}
      </div>
      {/* Before those of the player, which are always in front. */}
      <div aria-hidden="true">
        {heard.map(({ id, text, person }) => (
          <p
            key={id}
            ref={(bubble) => {
              person.bubble = bubble
            }}
            className={`${styles.bubble} ${styles.other}`}
          >
            {text}
          </p>
        ))}
      </div>
      <div ref={ref}>
        {messages.map(
          ({ id, text, from }) =>
            !from && (
              <p key={id} className={styles.bubble}>
                {text}
              </p>
            ),
        )}
      </div>
    </>
  )
}
