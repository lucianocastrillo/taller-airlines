import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { cargoLaptopBox } from '../../art/cargoLaptopBox.ts'
import { luggage } from '../../art/luggage.ts'
import {
  containerArt,
  contract,
  drawBelt,
  drawGourd,
  drawHook,
  drawKettle,
  drawLight,
  ingredients,
  papers,
  phone,
  ringLeft,
  ringRight,
  signedContract,
} from '../../art/pictures/miniGames.ts'
import { scannerArch } from '../../art/scannerArch.ts'
import { terminalFloor } from '../../art/terminalFloor.ts'
import { drawAvatar, walkStep } from '../../avatar/avatar.ts'
import { getCurrentTalent } from '../../data/talents.ts'
import { HALF_HEIGHT, HALF_WIDTH, toPixels } from '../../engine/iso.ts'
import { drawSprite } from '../../engine/sprite.ts'
import { Button } from '../../ui/Button.tsx'
import { palette } from '../../ui/palette.ts'
import { Art } from './Art.tsx'
import styles from './MiniGame.module.css'
import {
  BELT_WIDTH,
  containers,
  documents,
  HOOK,
  isBoiling,
  isGreen,
  isRinging,
  itemsAt,
  slots,
  WALK_STEPS,
  type cargoRules,
  type checkInRules,
  type ContainerId,
  type DocumentId,
  type galleyRules,
  type gateRules,
  type Ingredient,
  type Rules,
  type securityRules,
  type SlotId,
} from './rules.ts'

export type Board<State, Action> = { state: State; time: number; act: (action: Action) => void }
type BoardOf<R> = R extends Rules<infer State, infer Action> ? Board<State, Action> : never

const keys = <Key extends string>(object: Record<Key, unknown>) => Object.keys(object) as Key[]

// A document follows the pointer. Without moving it, a press is a click, which picks it.
function Paper({ id, held, signed, act }: { id: DocumentId; held: boolean; signed: boolean; act: BoardOf<typeof checkInRules>['act'] }) {
  const from = useRef<{ x: number; y: number } | null>(null)
  const dragged = useRef(false)
  const [moved, setMoved] = useState({ x: 0, y: 0 })

  function drop({ clientX, clientY }: PointerEvent) {
    from.current = null
    setMoved({ x: 0, y: 0 })
    if (!dragged.current) return
    const slot = document.elementsFromPoint(clientX, clientY).map((element) => element.closest<HTMLElement>('[data-slot]')?.dataset.slot)
    const found = slot.find(Boolean)
    if (found) act({ type: 'drop', document: id, slot: found as SlotId })
  }

  return (
    <button
      type="button"
      className={`${styles.piece} ${styles.paper} ${held ? styles.held : ''}`}
      disabled={!signed}
      aria-pressed={held}
      style={{ transform: `translate(${moved.x}px, ${moved.y}px)` }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        from.current = { x: event.clientX, y: event.clientY }
        dragged.current = false
      }}
      onPointerMove={(event) => {
        if (!from.current) return
        const x = event.clientX - from.current.x
        const y = event.clientY - from.current.y
        if (Math.hypot(x, y) > 6) dragged.current = true
        // On the grid of art pixels.
        if (dragged.current) setMoved({ x: Math.round(x / 2) * 2, y: Math.round(y / 2) * 2 })
      }}
      onPointerUp={drop}
      onPointerCancel={() => {
        from.current = null
        setMoved({ x: 0, y: 0 })
      }}
      // The click of the keyboard has no pointer before it.
      onClick={(event) => {
        if (event.detail === 0 || !dragged.current) act({ type: 'pick', document: id })
      }}
    >
      <Art {...papers[id]} />
      {documents[id].name}
    </button>
  )
}

export function CheckInBoard({ state: { signed, placed, held }, act }: BoardOf<typeof checkInRules>) {
  const slotRow = useRef<HTMLDivElement>(null)
  // With a document in hand, the keyboard goes on to the slots.
  useEffect(() => {
    if (held) slotRow.current!.querySelector<HTMLElement>(':enabled')!.focus()
  }, [held])
  return (
    <>
      <div ref={slotRow} className={styles.row}>
        {keys(slots).map((slot) => {
          const inside = placed.find((id) => documents[id].slot === slot)
          return (
            <button
              key={slot}
              type="button"
              className={`${styles.piece} ${styles.slot}`}
              data-slot={slot}
              disabled={!held || Boolean(inside)}
              aria-label={`${slots[slot]} slot${inside ? `, with the ${documents[inside].name}` : ''}`}
              onClick={() => act({ type: 'drop', document: held!, slot })}
            >
              <span className={styles.hole}>{inside && <Art {...papers[inside]} />}</span>
              {slots[slot]}
            </button>
          )
        })}
      </div>
      <div className={styles.row}>
        {keys(documents).map((id) =>
          placed.includes(id) ? (
            <span key={id} className={styles.gone} />
          ) : (
            <Paper key={id} id={id} held={held === id} signed={signed} act={act} />
          ),
        )}
      </div>
      <button type="button" className={`${styles.piece} ${styles.contract}`} disabled={signed} onClick={() => act({ type: 'sign' })}>
        <Art {...(signed ? signedContract : contract)} />
        {signed ? 'Contract signed' : 'Sign the contract'}
      </button>
    </>
  )
}

const floor = terminalFloor(palette.floor.mist)
// The scanner is on the fourth of six tiles, in the middle of three rows.
const LANE = { length: 6, width: 3, arch: 3 }
const scene = { width: (LANE.length + LANE.width) * HALF_WIDTH, height: 108 }

export function SecurityBoard({ state: { steps }, time, act }: BoardOf<typeof securityRules>) {
  const green = isGreen(time)
  function draw(context: CanvasRenderingContext2D) {
    context.save()
    context.translate(LANE.width * HALF_WIDTH, scene.height - (LANE.length + LANE.width) * HALF_HEIGHT - 6)
    for (let y = 0; y < LANE.width; y++) {
      for (let x = 0; x < LANE.length; x++) {
        const corner = toPixels({ x, y })
        context.save()
        context.translate(corner.x, corner.y)
        floor(context, x, y)
        context.restore()
      }
    }
    const x = (steps * (LANE.length - 1)) / (WALK_STEPS - 1)
    const feet = toPixels({ x: x + 0.5, y: 1.5 })
    const arch = toPixels({ x: LANE.arch, y: 0 })
    const part = (front: boolean) => drawSprite(context, scannerArch, arch.x, arch.y, 0, front ? scannerArch.drawFront : scannerArch.draw)
    const walker = () =>
      drawAvatar(context, getCurrentTalent().avatar, {
        ...feet,
        scale: 1,
        facing: 'SE',
        action: steps > 0 ? 'walk' : 'stand',
        time: steps * walkStep.frameMs,
      })
    const inside = Math.floor(x + 0.5)
    if (inside < LANE.arch) walker()
    part(false)
    if (inside === LANE.arch) walker()
    part(true)
    if (inside > LANE.arch) walker()
    context.restore()
    drawLight(context, scene.width - 24, 4, green)
  }
  return (
    <>
      <Art {...scene} draw={draw} />
      <div className={`${styles.row} ${styles.walk}`}>
        <p>
          {steps} of {WALK_STEPS} steps
        </p>
        <Button onClick={() => act('step')}>Walk</Button>
      </div>
    </>
  )
}

export function GateBoard({ state: { answered }, time, act }: BoardOf<typeof gateRules>) {
  const ringing = isRinging(answered, time)
  return (
    <>
      <button type="button" className={`${styles.piece} ${styles.phone} ${ringing ? styles.ringing : ''}`} onClick={() => act('answer')}>
        <span className={styles.row}>
          <span className={styles.wave}>{ringing && <Art {...ringLeft} />}</span>
          <Art {...phone} />
          <span className={styles.wave}>{ringing && <Art {...ringRight} />}</span>
        </span>
        Answer the phone
      </button>
      <p>{answered} of 3 calls answered</p>
    </>
  )
}

const BELT_HEIGHT = 74
const BELT_TOP = BELT_HEIGHT - 14
// A tile of art stands with its middle on the belt.
const onBelt = (x: number) => [x, BELT_TOP - 2 * HALF_HEIGHT + 2] as const

export function CargoBoard({ state: { caught }, time, act }: BoardOf<typeof cargoRules>) {
  const items = itemsAt(time)
  function draw(context: CanvasRenderingContext2D) {
    drawBelt(context, BELT_WIDTH, BELT_TOP, caught ? 0 : Math.floor(time / 24))
    if (caught) {
      drawSprite(context, cargoLaptopBox.delivered, ...onBelt(HOOK.x), 0)
    } else {
      for (const { kind, x, key } of items) {
        drawSprite(context, kind === 'laptop' ? cargoLaptopBox.delivered : key % 2 ? luggage.SE : luggage.SW, ...onBelt(x), 0)
      }
    }
    drawHook(context, HOOK.x, HOOK.reach, caught || items.some(({ x }) => Math.abs(x - HOOK.x) <= HOOK.reach))
  }
  return (
    <>
      {/* The button below does the same without a pointer. */}
      <div
        className={styles.belt}
        onPointerDown={(event) => {
          const x = (event.clientX - event.currentTarget.getBoundingClientRect().left) / 2
          act({ type: 'catch', x, reach: 18 })
        }}
      >
        <Art width={BELT_WIDTH} height={BELT_HEIGHT} draw={draw} />
      </div>
      <Button disabled={caught} onClick={() => act({ type: 'catch', ...HOOK })}>
        Catch
      </Button>
      <div className={styles.row}>
        {keys(containers).map((id: ContainerId) => (
          <button key={id} type="button" className={styles.piece} disabled={!caught} onClick={() => act({ type: 'load', container: id })}>
            <Art {...containerArt[id]} />
            {containers[id]}
          </button>
        ))}
      </div>
    </>
  )
}

const ingredientNames: Record<Ingredient, string> = { straw: 'Straw', yerba: 'Yerba', water: 'Hot water' }

export function GalleyBoard({ state: { added }, time, act }: BoardOf<typeof galleyRules>) {
  const boiling = isBoiling(time)
  function draw(context: CanvasRenderingContext2D) {
    drawGourd(context, 14, 11, added)
    drawKettle(context, 74, 14, boiling, Math.floor(time / 250))
  }
  return (
    <>
      <Art width={112} height={36} draw={draw} />
      <p>{boiling ? 'Kettle: 100 °C, boiling' : 'Kettle: 80 °C, just right'}</p>
      <div className={styles.row}>
        {keys(ingredientNames).map((id) => (
          <button key={id} type="button" className={styles.piece} onClick={() => act(id)}>
            <Art {...ingredients[id]} />
            {ingredientNames[id]}
          </button>
        ))}
      </div>
    </>
  )
}
