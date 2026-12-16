import { useSyncExternalStore } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { CrewCard } from '../../crew/CrewCard.tsx'
import { getCurrentTalent, LAPTOP_STATUSES, resetDemo, setLaptop, setStep } from '../../data/talents.ts'
import { cargoLaptopBox } from '../../art/cargoLaptopBox.ts'
import { findRoute, sameTile, steps } from '../../engine/route.ts'
import { cargo } from '../../rooms/cargo.ts'
import { cargoCrew } from './crew.ts'
import { copyNumber } from './LaptopProgress.tsx'

// Works as always, and lets a test see what the card subscribes to.
vi.mock('react', async (importActual) => {
  const actual = await importActual<typeof import('react')>()
  return { ...actual, useSyncExternalStore: vi.fn(actual.useSyncExternalStore) }
})

beforeEach(resetDemo)
afterEach(() => vi.unstubAllGlobals())

const card = () => renderToStaticMarkup(<CrewCard area="cargo" onClose={() => {}} />)
const read = () => card().replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
const id = () => getCurrentTalent().id

test('every free tile, the door and the crew member are reached from the entry', () => {
  const reach = (x: number, y: number) => findRoute(cargo, cargo.entry, (tile) => sameTile(tile, { x, y }))
  cargo.floor.tiles.forEach((row, y) =>
    [...row].forEach((tile, x) => {
      if (tile === '.' && !sameTile(cargo.crew, { x, y })) expect(reach(x, y), `${x}, ${y}`).not.toBeNull()
    }),
  )
  const { crew } = cargo
  expect(Object.values(steps).some((step) => reach(crew.x + step.x, crew.y + step.y))).toBe(true)
})

test('the laptop box looks different in every stage', () => {
  const drawings = LAPTOP_STATUSES.map((status) => {
    const drawn: string[] = []
    const context = {
      fillStyle: '',
      fillRect(...numbers: number[]) {
        drawn.push(`${context.fillStyle} ${numbers}`)
      },
    }
    cargoLaptopBox[status].draw(context as unknown as CanvasRenderingContext2D, 0)
    return drawn.join()
  })
  expect(new Set(drawings).size).toBe(3)
})

test('the box in the room follows the status of the laptop', () => {
  const box = cargo.furniture.find(({ sprite }) => sprite === cargoLaptopBox.in_transit)!
  for (const status of LAPTOP_STATUSES) {
    setLaptop(id(), { status })
    expect(box.sprite).toBe(cargoLaptopBox[status])
  }
})

test.each([
  ['preparing', 'Preparing'],
  ['in_transit', 'In transit'],
  ['delivered', 'Delivered'],
] as const)('when the laptop is %s the card marks only that stage', (status, name) => {
  setLaptop(id(), { status })
  expect(read()).toContain('Preparing In transit Delivered')
  expect([...card().matchAll(/<li aria-current="step">.*?<\/svg>([^<]*)/g)].map(([, text]) => text)).toEqual([name])
})

test('only in transit the card shows the courier and the tracking number, or that they are coming', () => {
  expect(read()).toContain('Courier: Nimbus Parcel Tracking number: NMB-204817 Copy number')
  setLaptop(id(), { courier: 'Paper Kite Post', trackingNumber: 'PKP-1' })
  expect(read()).toContain('Courier: Paper Kite Post Tracking number: PKP-1')
  for (const missing of [{ courier: '' }, { trackingNumber: '' }]) {
    setLaptop(id(), { courier: 'Nimbus Parcel', trackingNumber: 'NMB-1', ...missing })
    expect(read()).toContain('Tracking coming soon')
    expect(read()).not.toContain('Copy number')
  }
  for (const status of ['preparing', 'delivered'] as const) {
    setLaptop(id(), { status, trackingNumber: 'NMB-1' })
    expect(read()).not.toMatch(/Tracking coming soon|Courier:|NMB-1/)
  }
})

test('copying the number confirms it, or says that it was not possible', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  expect(await copyNumber('NMB-1')).toBe('Copied')
  expect(writeText).toHaveBeenCalledWith('NMB-1')
  writeText.mockRejectedValue(new Error('denied'))
  expect(await copyNumber('NMB-1')).toMatch('Could not copy')
})

test('when the step is blocked the card says so above the stages, with how to reach the team', () => {
  expect(read()).not.toContain('Your laptop is blocked')
  setStep(id(), 'cargo', 'blocked')
  const notice = read().split('Your laptop is blocked')[1].split('Preparing In transit Delivered')[0]
  expect(notice).toContain('The Asset Management team is on it')
  for (const line of cargoCrew.howToReach) expect(notice).toContain(line)
})

test('the open card draws itself again when the laptop changes', () => {
  read()
  // There is no browser in the tests: this stands for React, which draws the card again when the store calls.
  const [subscribe] = vi.mocked(useSyncExternalStore).mock.lastCall!
  let text = ''
  const stop = subscribe(() => {
    text = read()
  })
  setLaptop(id(), { courier: 'Paper Kite Post' })
  expect(text).toContain('Courier: Paper Kite Post')
  setLaptop(id(), { trackingNumber: 'PKP-9' })
  expect(text).toContain('Tracking number: PKP-9')
  setLaptop(id(), { status: 'delivered' })
  expect(text).not.toContain('Courier:')
  stop()
})
