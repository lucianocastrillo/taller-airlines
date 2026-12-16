import { useState, type FormEvent } from 'react'
import { player } from '../../engine/player.ts'
import { Button } from '../../ui/Button.tsx'
import { TextField } from '../../ui/TextField.tsx'
import styles from './ChatBar.module.css'
import { say } from './messages.ts'

const MAX_LENGTH = 120
// From this many characters left, the limit shows.
const CLOSE_TO_LIMIT = 20

// Where messages are typed, and the emotes. SpeechBubbles.tsx shows the messages.
export function ChatBar() {
  const [text, setText] = useState('')

  function send(event: FormEvent) {
    event.preventDefault()
    say(text)
    setText('')
  }

  return (
    <div className={styles.bar}>
      <form className={styles.form} onSubmit={send}>
        <div className={styles.message}>
          <TextField
            label="Message"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={MAX_LENGTH}
            // Otherwise the browser keeps what was sent, to suggest it later.
            autoComplete="off"
            enterKeyHint="send"
          />
          <p role="status" className={styles.limit}>
            {text.length >= MAX_LENGTH - CLOSE_TO_LIMIT && `${text.length} of ${MAX_LENGTH}`}
          </p>
        </div>
        {/* The field keeps the focus, so the keyboard of a phone stays open. */}
        <Button type="submit" onMouseDown={(event) => event.preventDefault()}>
          Send
        </Button>
      </form>
      <div>
        <Button onClick={() => player.emote('wave')}>Wave</Button>
        <Button onClick={() => player.emote('dance')}>Dance</Button>
        <Button onClick={() => player.emote('thumbs-up')}>Thumbs up</Button>
      </div>
    </div>
  )
}
