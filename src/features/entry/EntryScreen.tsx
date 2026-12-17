import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import {
  createVisitor,
  getCurrentTalent,
  getTalents,
  setAvatar,
  setCurrentTalent,
  startMission,
  subscribe,
  type Avatar,
  type Talent,
  VISITOR_ID,
} from '../../data/talents.ts'
import { Button } from '../../ui/Button.tsx'
import page from '../../ui/page.module.css'
import { Panel } from '../../ui/Panel.tsx'
import { TextField } from '../../ui/TextField.tsx'
import { BoardingPass, formatStartDate } from '../boarding-pass/BoardingPass.tsx'
import { AvatarCreator } from './AvatarCreator.tsx'
import styles from './EntryScreen.module.css'
import { NightScene } from './NightScene.tsx'

const stepTitles = {
  role: 'Who is flying?',
  name: 'What is your first name?',
  profile: 'Choose your demo profile',
  avatar: 'Build your avatar',
  pass: 'Your boarding pass is ready',
}
type Step = keyof typeof stepTitles

const MAX_NAME_LENGTH = 20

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
  const [name, setName] = useState('')
  const step = steps.at(-1)!
  const look = looks[current.id] ?? current.avatar

  // The button that changed the step is gone, so the keyboard continues from the top of the new one.
  const stepRef = useRef<HTMLDivElement>(null)
  const shownStep = useRef(step)
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    window.scrollTo(0, 0)
    // So the whole avatar and an option are in view at once.
    if (step === 'avatar') stepRef.current!.scrollIntoView()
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

  function submitName(event: FormEvent) {
    event.preventDefault()
    createVisitor(name)
    createAvatar(getCurrentTalent())
  }

  // Every visit is a new mission. A reload of the game goes on with it.
  function enterGame() {
    startMission(current.id)
    open('#/game')
  }

  const title = <h1 className={styles.title}>Taller Airlines: Your Onboarding Flight</h1>
  const demoNote = 'Everything shown here is demo data. The people, dates and deliveries are invented.'

  if (step === 'role') {
    return (
      <main>
        <div key={step} ref={stepRef} className={styles.welcome} role="group" aria-label={stepTitles.role} tabIndex={-1}>
          <div className={styles.intro}>
            <p>
              Welcome to{' '}
              <img src={`${import.meta.env.BASE_URL}brand/taller-wordmark-white-color.svg`} alt="Taller" width={960} height={120} />
            </p>
            {title}
            <p>Every new hire is a flight. No laptop, no takeoff.</p>
            <div className={styles.start}>
              <Button onClick={() => goTo('name')}>Start your flight</Button>
            </div>
          </div>
          <NightScene />
          <div className={styles.below}>
            {current.avatarCreated && (
              <section className={styles.back} aria-labelledby="welcome-back">
                <h2 id="welcome-back">Welcome back, {current.name}</h2>
                <Button onClick={enterGame}>Continue to the game</Button>
                <Button onClick={() => goTo('profile')}>Change profile</Button>
                <Button onClick={() => createAvatar(current)}>Change avatar</Button>
              </section>
            )}
            <p>
              {demoNote}{' '}
              <a className={styles.staff} href="#/staff">
                Staff demo
              </a>
            </p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={page.page}>
      {title}
      <p>{demoNote}</p>

      <div key={step} ref={stepRef} className={styles.step} role="group" aria-label={stepTitles[step]} tabIndex={-1}>
        {step === 'name' && (
          <Panel title={stepTitles.name}>
            <form className={styles.step} onSubmit={submitName}>
              <TextField
                label="First name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="given-name"
              />
              <p>It stays on this device. Other visitors never see it.</p>
              <Button type="submit" disabled={!name.trim()}>
                Continue
              </Button>
            </form>
            <button type="button" className={styles.demo} onClick={() => goTo('profile')}>
              Use a demo profile
            </button>
          </Panel>
        )}

        {step === 'profile' && (
          <Panel title={stepTitles.profile}>
            <ul className={styles.profiles}>
              {talents.filter(({ id }) => id !== VISITOR_ID).map((talent) => {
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
            <Button onClick={enterGame}>Enter the airport</Button>
          </>
        )}

        {steps.length > 1 && <Button onClick={() => setSteps(steps.slice(0, -1))}>Back</Button>}
      </div>
    </main>
  )
}
