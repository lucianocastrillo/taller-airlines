import { useEffect, useRef, useState } from 'react'
import { AvatarCanvas } from '../../avatar/AvatarCanvas.tsx'
import type { StepId } from '../../data/talents.ts'
import { areas } from '../../engine/areas.ts'
import { Button } from '../../ui/Button.tsx'
import { Dialog } from '../../ui/Dialog.tsx'
import { useBoardingPass } from '../boarding-pass/BoardingPass.tsx'
import { StampPlaces } from '../boarding-pass/Stamps.tsx'
import { createSound, loadMuted, saveMuted, type Sound } from '../takeoff/sound.ts'
import styles from './Celebration.module.css'

// When the stamp of the animation is on the paper.
const STAMPED_MS = 400

// What each team does for the visitor, in one line.
const thanks: Record<StepId, string> = {
  'check-in': 'We get your contract and your papers ready, so you only have to sign.',
  security: 'We take care of your background check, so you walk in with everything clear.',
  gate: 'We host your welcome call, so you know who is who from the start.',
  cargo: 'We set up your laptop and send it to your door, ready to turn on.',
  galley: 'We are here for any question, with a mate in hand.',
}

const colors = ['coral', 'gold', 'moss', 'azure', 'rose']
const confetti = Array.from({ length: 30 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}%`,
  background: `var(--clothes-${colors[i % colors.length]})`,
  animationDelay: `${STAMPED_MS + ((i * 7) % 10) * 60}ms`,
}))

// The crew member cheers while the stamp comes down on the pass.
export function Celebration({ area, onClose }: { area: StepId; onClose: () => void }) {
  const { talent, stamps, stampsText } = useBoardingPass()
  const { crew } = areas[area]
  const [look] = useState({ ...crew.look, uniform: area })
  const pass = useRef<HTMLElement>(null)
  const sound = useRef<Sound>(null)
  const [muted, setMuted] = useState(loadMuted)
  const [landed, setLanded] = useState(false)

  useEffect(() => {
    // Not on a button: who is still tapping fast would close it.
    pass.current!.focus()
    const { play, unblock, close } = (sound.current = createSound())
    unblock()
    const timer = setTimeout(() => {
      setLanded(true)
      play('stamp')
    }, STAMPED_MS)
    return () => {
      clearTimeout(timer)
      close()
    }
  }, [])

  useEffect(() => sound.current!.setMuted(muted), [muted])

  return (
    <Dialog title={`${crew.name} stamps your pass!`} onClose={onClose}>
      <div className={styles.crew}>
        <AvatarCanvas look={look} facing="SE" action="dance" scale={1} />
        <p className={styles.thanks}>{thanks[area]}</p>
      </div>
      <section ref={pass} className={`${styles.pass} ${styles.slam}`} aria-label="Boarding pass" tabIndex={-1}>
        <p>
          <span>Boarding pass</span> {talent.name}
        </p>
        <StampPlaces stamps={stamps} newest={area} />
      </section>
      <p role="status" className={styles.result}>
        {landed && `Stamp collected! ${stampsText}`}
      </p>
      <div className={styles.controls}>
        <Button onClick={onClose}>Continue</Button>
        <Button
          onClick={() => {
            saveMuted(!muted)
            setMuted(!muted)
          }}
        >
          {muted ? 'Unmute' : 'Mute'}
        </Button>
      </div>
      <div className={styles.confetti} aria-hidden="true">
        {confetti.map((style, i) => (
          <span key={i} style={style} />
        ))}
      </div>
    </Dialog>
  )
}
