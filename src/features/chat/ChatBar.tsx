import { useState, type FormEvent } from 'react'
import type { Emote } from '../../engine/gesture.ts'
import { player } from '../../engine/player.ts'
import { getArea } from '../../engine/travel.ts'
import { PHRASE_IDS, PHRASES, type PhraseId } from '../../live/contract.ts'
import { send as tellOthers } from '../../live/live.ts'
import { Button } from '../../ui/Button.tsx'
import { TextField } from '../../ui/TextField.tsx'
import styles from './ChatBar.module.css'
import { say } from './messages.ts'

const MAX_LENGTH = 120
// From this many characters left, the limit shows.
const CLOSE_TO_LIMIT = 20

function sayPhrase(phrase: PhraseId) {
  say(PHRASES[phrase])
  tellOthers('phrase', { phrase, area: getArea() })
}

function play(emote: Emote) {
  player.emote(emote)
  tellOthers('emote', { emote, area: getArea() })
}

// Where messages are typed, the phrases and the emotes. SpeechBubbles.tsx shows what is said.
// Everyone in the room sees the phrases and the emotes. What is typed never leaves this browser, because nobody moderates it.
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
            label="Message only you can see"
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
        <Button onClick={() => play('wave')}>Wave</Button>
        <Button onClick={() => play('dance')}>Dance</Button>
        <Button onClick={() => play('thumbs-up')}>Thumbs up</Button>
      </div>
      <div className={styles.phrases} role="group" aria-label="Phrases">
        {PHRASE_IDS.map((id) => (
          <Button key={id} onClick={() => sayPhrase(id)}>
            {PHRASES[id]}
          </Button>
        ))}
      </div>
    </div>
  )
}
