import { useEffect, useRef, useState, type ComponentType } from 'react'
import type { StepId } from '../../data/talents.ts'
import { Button } from '../../ui/Button.tsx'
import { Dialog } from '../../ui/Dialog.tsx'
import { ProgressBar } from '../../ui/ProgressBar.tsx'
import { CargoBoard, CheckInBoard, GalleyBoard, GateBoard, SecurityBoard, type Board } from './boards.tsx'
import { advance, cargoRules, checkInRules, galleyRules, gateRules, perform, securityRules, type Round, type Rules } from './rules.ts'
import { getPlaying } from '../takeoff/takeoff.ts'
import styles from './MiniGame.module.css'

type Props = { onWin: () => void; onClose: () => void }

// The same for the five: the instructions, the time left, the result and another try.
export function createGame<State, Action>(rules: Rules<State, Action>, Board: ComponentType<Board<State, Action>>) {
  const start: Round<State> = { state: rules.start, time: 0 }

  return function Game({ onWin, onClose }: Props) {
    const [round, setRound] = useState(start)
    const board = useRef<HTMLDivElement>(null)
    const { state, time, won, missed } = round
    const over = Boolean(won || missed)

    useEffect(() => {
      if (over) return
      let last: number | undefined
      let request = requestAnimationFrame(function frame(now) {
        request = requestAnimationFrame(frame)
        // After a hidden tab it goes on from where it was, instead of using up the time.
        // During the shared takeoff, which covers it, it waits.
        const ms = getPlaying() ? 0 : Math.min(now - (last ?? now), 100)
        last = now
        setRound((round) => advance(rules, round, ms))
      })
      return () => cancelAnimationFrame(request)
    }, [over])

    useEffect(() => {
      if (won) onWin()
    }, [won, onWin])

    // The keyboard goes on with what can be pressed now, also after the button it was on is used up.
    useEffect(() => {
      const focused = document.activeElement
      if (over || (board.current!.contains(focused) && !focused!.matches(':disabled'))) return
      board.current!.querySelector<HTMLElement>('button:enabled:not([tabindex])')?.focus()
    }, [state, over])

    return (
      <Dialog title={rules.title} onClose={onClose}>
        <p>{rules.how}</p>
        <ProgressBar
          label="Time left"
          value={Math.ceil((rules.limit - time) / 1000)}
          max={Math.ceil(rules.limit / 1000)}
          text={`${Math.ceil((rules.limit - time) / 1000)} s`}
        />
        <div className={styles.play}>
          <div
            ref={board}
            className={styles.board}
            inert={over}
            // Each press counts once, however long the key is down.
            onKeyDown={(event) => {
              if (event.repeat && event.key !== 'Tab') event.preventDefault()
            }}
          >
            <Board state={state} time={time} act={(action) => setRound((round) => perform(rules, round, action))} />
          </div>
          {missed && (
            <div className={styles.again}>
              <Button autoFocus onClick={() => setRound(start)}>
                Try again
              </Button>
            </div>
          )}
        </div>
        <p role="status" className={missed ? styles.missed : styles.say}>
          {missed ? `${missed} No worries, try again!` : rules.say(state, time)}
        </p>
      </Dialog>
    )
  }
}

export const miniGames: Record<StepId, ComponentType<Props>> = {
  'check-in': createGame(checkInRules, CheckInBoard),
  security: createGame(securityRules, SecurityBoard),
  gate: createGame(gateRules, GateBoard),
  cargo: createGame(cargoRules, CargoBoard),
  galley: createGame(galleyRules, GalleyBoard),
}
