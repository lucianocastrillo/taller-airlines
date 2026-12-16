import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  getCurrentTalent,
  getTalents,
  setAvatar,
  setCurrentTalent,
  subscribe,
  type Avatar,
  type Talent,
} from '../../data/talents.ts'
import { Button } from '../../ui/Button.tsx'
import page from '../../ui/page.module.css'
import { Panel } from '../../ui/Panel.tsx'
import { BoardingPass, formatStartDate } from '../boarding-pass/BoardingPass.tsx'
import { AvatarCreator } from './AvatarCreator.tsx'
import styles from './EntryScreen.module.css'

const stepTitles = {
  role: 'Who is flying?',
  profile: 'Choose your demo profile',
  avatar: 'Build your avatar',
  pass: 'Your boarding pass is ready',
}
type Step = keyof typeof stepTitles

function open(hash: string) {
  window.location.hash = hash
}

export function EntryScreen() {
  const talents = useSyncExternalStore(subscribe, getTalents, getTalents)
  const current = useSyncExternalStore(subscribe, getCurrentTalent, getCurrentTalent)
  // Every step visited, so going back returns to the one before, whichever way the visitor came.
  const [steps, setSteps] = useState<Step[]>(['role'])
  // Choices not saved yet, by talent, so going back does not lose them.
  const [looks, setLooks] = useState<Record<Talent['id'], Avatar>>({})
  const step = steps.at(-1)!
  const look = looks[current.id] ?? current.avatar

  // The button that changed the step is gone, so the keyboard continues from the top of the new one.
  const stepRef = useRef<HTMLDivElement>(null)
  const shownStep = useRef(step)
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    window.scrollTo(0, 0)
    stepRef.current!.focus({ preventScroll: true })
  }, [step])

  function goTo(next: Step) {
    setSteps([...steps, next])
  }

  function createAvatar({ id, avatar }: Talent) {
    setCurrentTalent(id)
    setLooks({ [id]: avatar, ...looks })
    goTo('avatar')
  }

  return (
    <main className={page.page}>
      <h1 className={styles.title}>Taller Airlines: Your Onboarding Flight</h1>
      <p>Everything shown here is demo data. The people, dates and deliveries are invented.</p>

      <div key={step} ref={stepRef} className={styles.step} role="group" aria-label={stepTitles[step]} tabIndex={-1}>
        {step === 'role' && (
          <>
            <Panel title="Welcome to Taller">
              {/* The title is its text alternative. */}
              <img src={`${import.meta.env.BASE_URL}brand/taller-wordmark-full-color.svg`} alt="" width={240} />
            </Panel>
            {current.avatarCreated && (
              <Panel title={`Welcome back, ${current.name}`}>
                <div className={page.row}>
                  <Button onClick={() => open('#/game')}>Continue to the game</Button>
                  <Button onClick={() => goTo('profile')}>Change profile</Button>
                  <Button onClick={() => createAvatar(current)}>Change avatar</Button>
                </div>
              </Panel>
            )}
            <Panel title={stepTitles.role}>
              <div className={page.row}>
                <Button onClick={() => goTo('profile')}>I'm a new talent</Button>
                <Button onClick={() => open('#/staff')}>I'm Taller staff</Button>
              </div>
            </Panel>
          </>
        )}

        {step === 'profile' && (
          <Panel title={stepTitles.profile}>
            <ul className={styles.profiles}>
              {talents.map((talent) => {
                const chosen = talent.id === current.id && (talent.avatarCreated || talent.id in looks)
                return (
                  <li key={talent.id}>
                    <Button aria-current={chosen || undefined} onClick={() => createAvatar(talent)}>
                      <span className={styles.profile}>
                        <span className={styles.name}>{talent.name}</span> <span>{talent.role}</span>{' '}
                        <span>Starts {formatStartDate(talent.startDate)}</span>
                      </span>
                    </Button>
                  </li>
                )
              })}
            </ul>
          </Panel>
        )}

        {step === 'avatar' && (
          <Panel title={stepTitles.avatar}>
            <AvatarCreator look={look} onChange={(changed) => setLooks({ ...looks, [current.id]: changed })} />
            <Button
              onClick={() => {
                setAvatar(current.id, look)
                goTo('pass')
              }}
            >
              Save and get my boarding pass
            </Button>
          </Panel>
        )}

        {step === 'pass' && (
          <>
            <BoardingPass />
            <Button onClick={() => open('#/game')}>Enter the airport</Button>
          </>
        )}

        {steps.length > 1 && <Button onClick={() => setSteps(steps.slice(0, -1))}>Back</Button>}
      </div>
    </main>
  )
}
