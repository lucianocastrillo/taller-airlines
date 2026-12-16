import { useEffect, useSyncExternalStore, type Ref } from 'react'
import { player } from '../../engine/player.ts'
import { clearMessages, getMessages, subscribe } from './messages.ts'
import styles from './SpeechBubbles.module.css'

// The messages over the world. runRoom places each one above the player.
export function SpeechBubbles({ ref }: { ref: Ref<HTMLDivElement> }) {
  const messages = useSyncExternalStore(subscribe, getMessages, getMessages)
  // Whoever comes back to the game can be another talent, who did not say or do this.
  useEffect(
    () => () => {
      clearMessages()
      player.emote(null)
    },
    [],
  )
  return (
    <div ref={ref}>
      {messages.map(({ id, text }) => (
        <p key={id} className={styles.bubble}>
          {text}
        </p>
      ))}
    </div>
  )
}
