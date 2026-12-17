import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { loadBestTime } from '../../data/bestTime.ts'
import { startMission, STEP_IDS, type Avatar, type Talent } from '../../data/talents.ts'
import { scaleFor } from '../../engine/iso.ts'
import { travelTo } from '../../engine/travel.ts'
import { getOnline, subscribe as subscribeToOnline } from '../../live/live.ts'
import { Button } from '../../ui/Button.tsx'
import { showModal } from '../../ui/Dialog.tsx'
import { Icon } from '../../ui/Icon.tsx'
import { StampPlaces } from '../boarding-pass/Stamps.tsx'
import { cues, drawScene, MIN_SIZE, sceneAt, scenes, TOTAL_MS } from './scenes.ts'
import { COUNTDOWN_MS, getCountdown, getStarter, getWait, startShared, stayHere, subscribe as subscribeToShared, watchShared } from './shared.ts'
import { createSound, loadMuted, saveMuted, type Sound } from './sound.ts'
import { closeTakeoff, endTakeoff, getPlaying, previewTakeoff, subscribe, watchFlight } from './takeoff.ts'
import styles from './Takeoff.module.css'

// The buttons of the preview and of the shared one, and the takeoff itself when it plays.
export function Takeoff() {
  const playing = useSyncExternalStore(subscribe, getPlaying, getPlaying)
  const online = useSyncExternalStore(subscribeToOnline, getOnline, getOnline)
  const starter = useSyncExternalStore(subscribeToShared, getStarter, getStarter)
  useEffect(watchFlight, [])
  useEffect(watchShared, [])
  return (
    <>
      <Button onClick={previewTakeoff}>Preview takeoff</Button>
      {online && <SharedButton />}
      {starter && !playing && <Countdown starter={starter} />}
      {playing && <Sequence talent={playing.talent} stamped={playing.stamped} others={playing.others} />}
    </>
  )
}

function SharedButton() {
  const wait = useSyncExternalStore(subscribeToShared, getWait, getWait)
  return (
    // In minutes for a screen reader, so it does not speak every second.
    <Button disabled={wait > 0} aria-label={wait ? `Taller takeoff, again in less than ${wait > 60 ? '2 minutes' : '1 minute'}` : undefined} onClick={startShared}>
      Taller takeoff{wait > 0 && ` ${formatTime(wait * 1000)}`}
    </Button>
  )
}

// On top of everything, without taking the focus from what the person is doing.
function Countdown({ starter }: { starter: string }) {
  const seconds = useSyncExternalStore(subscribeToShared, getCountdown, getCountdown)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      // It does not close an open card too.
      event.preventDefault()
      event.stopPropagation()
      stayHere()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])
  return createPortal(
    <div className={styles.countdown}>
      {/* Read once: the number that changes is not part of it. */}
      <p role="alert">
        {starter} started a Taller takeoff<span className={styles.spoken}>. It plays in {COUNTDOWN_MS / 1000} seconds. Press Escape to stay here.</span>
      </p>
      <span className={styles.seconds} aria-hidden="true">
        {seconds}
      </span>
      <Button onClick={stayHere}>
        Stay here <span className={styles.key}>(Esc)</span>
      </Button>
    </div>,
    // While a dialog is open nothing outside it can be pressed.
    document.querySelector('dialog[open]') ?? document.body,
  )
}

export function Welcome({ name, online }: { name: string; online?: number }) {
  return (
    <>
      <h1>Welcome aboard, {name}!</h1>
      {online && <p>{online === 1 ? '1 person was' : `${online} people were`} online</p>}
      <p>Welcome to Taller</p>
      {/* The line above is its text alternative. */}
      <img src={`${import.meta.env.BASE_URL}brand/taller-wordmark-full-color.svg`} alt="" width={240} />
    </>
  )
}

// As 1:47.
function formatTime(ms: number) {
  const seconds = Math.floor(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

// The end of the takeoff earned with the stamps, with the pass large and whole on the screen for a screenshot.
// A talent opened from the staff view has no time: nobody started that mission.
export function StampedWelcome({ name, time, best }: { name: string; time?: number; best?: number }) {
  return (
    <>
      <h1>Welcome to Taller, {name}!</h1>
      <section className={styles.pass} aria-label="Stamped boarding pass">
        <p className={styles.passHeader}>
          <img src={`${import.meta.env.BASE_URL}brand/taller-wordmark-white-color.svg`} alt="Taller" width={160} height={20} />
          <Icon name="plane" />
        </p>
        <p className={styles.passName}>
          <span>Boarding pass</span> {name}
        </p>
        <StampPlaces stamps={STEP_IDS} />
        {time !== undefined && (
          <p className={styles.time}>
            <strong>Boarded in {formatTime(time)}</strong> {best !== undefined && <span>Best time {formatTime(best)}</span>}
          </p>
        )}
      </section>
    </>
  )
}

function Sequence({ talent, stamped, others }: { talent: Talent; stamped?: boolean; others?: Avatar[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const sound = useRef<Sound>(null)
  const [muted, setMuted] = useState(loadMuted)
  const [welcome, setWelcome] = useState(false)
  const [ended, setEnded] = useState(false)
  // The mission always ends on its final card, so skipping the flight goes to it.
  const toCard = stamped && !welcome
  const skipped = useRef(false)

  useEffect(() => {
    const { play, unblock, close } = (sound.current = createSound())
    // Enough when the takeoff starts from a click, or after one.
    unblock()
    const context = canvas.current!.getContext('2d')!
    const place = canvas.current!.parentElement!
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let time = 0
    let lastFrame: number | undefined
    let request = requestAnimationFrame(function frame(now) {
      request = requestAnimationFrame(frame)
      if (skipped.current) time = Math.max(time, scenes.at(-1)!.start - 1)
      const before = time
      // After a hidden tab it goes on from where it was, instead of jumping ahead.
      time += Math.min(now - (lastFrame ?? now), 100)
      lastFrame = now
      for (const { at, sound } of cues) if (before < at && time >= at) play(sound)
      if (sceneAt(time).name === 'welcome') setWelcome(true)
      if (before < TOTAL_MS && time >= TOTAL_MS) {
        setEnded(true)
        endTakeoff()
      }

      const { clientWidth, clientHeight } = place
      // Larger art pixels on a larger screen, so the scene always fills it.
      const smallest = scaleFor(window.devicePixelRatio)
      const times = Math.floor(Math.min(clientWidth / MIN_SIZE.width, clientHeight / MIN_SIZE.height) / smallest)
      const scale = smallest * Math.max(1, times)
      const width = Math.ceil(clientWidth / scale)
      const height = Math.ceil(clientHeight / scale)
      if (context.canvas.width !== width) context.canvas.width = width
      if (context.canvas.height !== height) context.canvas.height = height
      context.canvas.style.width = `${width * scale}px`
      context.canvas.style.height = `${height * scale}px`
      drawScene(context, width, height, time, talent.avatar, reducedMotion.matches, others)
    })
    return () => {
      cancelAnimationFrame(request)
      close()
    }
  }, [talent, others])

  useEffect(() => sound.current!.setMuted(muted), [muted])

  return (
    <dialog
      ref={showModal}
      className={styles.takeoff}
      aria-label="Takeoff"
      onClick={() => sound.current!.unblock()}
      // Escape closes it, and without a previous click some browsers send no cancel event.
      // In development React opens it twice, and the first closing arrives when it is open again.
      onClose={(event) => {
        if (event.currentTarget.open) return
        if (!toCard) return closeTakeoff()
        skipped.current = true
        event.currentTarget.showModal()
      }}
    >
      <canvas ref={canvas} className={styles.canvas} />
      <div className={styles.over}>
        <div className={`${styles.message} ${stamped ? styles.stamped : ''}`} aria-live="polite">
          {welcome && (stamped ? <StampedWelcome name={talent.name} time={talent.boardedMs} best={loadBestTime()} /> : others ? <Welcome name="everyone" online={others.length + 1} /> : <Welcome name={talent.name} />)}
        </div>
        <div className={styles.controls}>
          {welcome && stamped && (
            <Button
              onClick={() => {
                startMission(talent.id)
                travelTo('check-in')
                closeTakeoff()
              }}
            >
              Play again
            </Button>
          )}
          <Button onClick={() => (toCard ? (skipped.current = true) : closeTakeoff())}>{ended ? 'Back to the game' : 'Skip'}</Button>
          <Button
            onClick={() => {
              saveMuted(!muted)
              setMuted(!muted)
            }}
          >
            {muted ? 'Unmute' : 'Mute'}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
