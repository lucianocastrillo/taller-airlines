import { afterEach, beforeEach, expect, test, vi } from 'vitest'

let saved: Map<string, string>

// Importing the module again is what a page reload does: only the saved data survives.
function openPage() {
  vi.resetModules()
  return import('./talents.ts')
}

beforeEach(() => {
  saved = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
  })
  // Late evening in Buenos Aires is already the next day in UTC.
  vi.stubEnv('TZ', 'America/Argentina/Buenos_Aires')
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 30, 23, 30))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test('the first visit has six different talents that show every status', async () => {
  const { getTalents, getCurrentTalent, STEP_STATUSES, LAPTOP_STATUSES } = await openPage()
  const talents = getTalents()

  expect(talents).toHaveLength(6)
  for (const key of ['id', 'name', 'role'] as const) expect(new Set(talents.map((t) => t[key])).size).toBe(6)
  expect(new Set(talents.flatMap((t) => Object.values(t.steps)))).toEqual(new Set(STEP_STATUSES))
  expect(new Set(talents.map((t) => t.laptop.status))).toEqual(new Set(LAPTOP_STATUSES))
  for (const t of talents) expect(t.steps.cargo === 'done').toBe(t.laptop.status === 'delivered')
  expect(getCurrentTalent()).toBe(talents[0])
})

test('the talents are the six of the demo, flying to Córdoba or Buenos Aires', async () => {
  const { getTalents } = await openPage()
  expect(getTalents().map(({ name, role }) => [name, role])).toEqual([
    ['Martina López', 'Frontend Engineer'],
    ['Tomás Herrera', 'Backend Engineer'],
    ['Camila Sosa', 'Product Designer'],
    ['Facundo Díaz', 'QA Engineer'],
    ['Agustina Romero', 'Data Analyst'],
    ['Lautaro Medina', 'Project Manager'],
  ])
  expect(new Set(getTalents().map((t) => t.destination))).toEqual(new Set(['Buenos Aires', 'Córdoba']))
})

test('one talent can take off today, one is held today and the rest start later', async () => {
  const { getTalents, getFlightState } = await openPage()
  const today = getTalents().filter((t) => t.startDate === '2026-12-30')
  const later = getTalents().filter((t) => t.startDate > '2026-12-30')

  expect(today.map(getFlightState).sort()).toEqual(['cleared', 'holding'])
  expect(later).toHaveLength(4)
  expect(later.map(getFlightState)).toContain('ready')
})

test('start dates do not move on the next day', async () => {
  const first = (await openPage()).getTalents()
  vi.setSystemTime(new Date(2026, 11, 31, 9))

  expect((await openPage()).getTalents()).toEqual(first)
})

test('changes survive a reload', async () => {
  const page = await openPage()
  const { id } = page.getTalents()[4]
  page.setCurrentTalent(id)
  page.setStep(id, 'gate', 'blocked')
  page.setLaptop(id, { status: 'in_transit', courier: 'Test Courier', trackingNumber: 'T-1' })
  page.setAvatar(id, { top: 'raincoat', shoes: 'rain boots' })
  page.markTakeoffPlayed(id)

  const reloaded = await openPage()
  expect(reloaded.getTalents()).toEqual(page.getTalents())
  expect(reloaded.getCurrentTalent()).toMatchObject({
    id,
    steps: { gate: 'blocked', cargo: 'pending' },
    laptop: { status: 'in_transit', courier: 'Test Courier', trackingNumber: 'T-1' },
    avatar: { top: 'raincoat', bottom: 'skirt', shoes: 'rain boots' },
    takeoffPlayed: true,
  })
})

test('only a talent with a saved avatar counts as having created one, also after a reload', async () => {
  const page = await openPage()
  const { id } = page.getTalents()[4]
  expect(page.getTalents().filter((t) => t.avatarCreated)).toEqual([])
  page.setAvatar(id, { top: 'shirt' })

  expect((await openPage()).getTalents().filter((t) => t.avatarCreated).map((t) => t.id)).toEqual([id])
})

test('cargo is done exactly when the laptop is delivered', async () => {
  const { getCurrentTalent, setStep, setLaptop } = await openPage()
  const { id } = getCurrentTalent()
  const cargoAndLaptop = () => [getCurrentTalent().steps.cargo, getCurrentTalent().laptop.status]

  setStep(id, 'cargo', 'done')
  expect(cargoAndLaptop()).toEqual(['done', 'delivered'])
  setStep(id, 'cargo', 'blocked')
  expect(cargoAndLaptop()).toEqual(['blocked', 'in_transit'])

  setLaptop(id, { status: 'delivered' })
  expect(cargoAndLaptop()).toEqual(['done', 'delivered'])
  setLaptop(id, { status: 'in_transit' })
  expect(cargoAndLaptop()).toEqual(['in_progress', 'in_transit'])

  setLaptop(id, { status: 'delivered', trackingNumber: '' })
  setStep(id, 'cargo', 'pending')
  expect(cargoAndLaptop()).toEqual(['pending', 'preparing'])
})

test('a mission starts with every step pending, for that talent only, and stays valid after a reload', async () => {
  const page = await openPage()
  const [, tomas, ...others] = page.getTalents()
  page.markTakeoffPlayed(tomas.id)
  page.startMission(tomas.id)
  page.setStep(tomas.id, 'cargo', 'done')
  page.startMission(tomas.id)

  const reloaded = (await openPage()).getTalents()
  expect(reloaded[1]).toEqual({
    ...tomas,
    steps: { 'check-in': 'pending', security: 'pending', gate: 'pending', cargo: 'pending', galley: 'pending' },
    laptop: { ...tomas.laptop, status: 'preparing' },
    takeoffPlayed: false,
  })
  expect(reloaded.slice(2)).toEqual(others)
})

test.each([
  ['the day before', new Date(2027, 0, 9, 23, 59), 'boarding', 'ready'],
  ['the start day, at midnight', new Date(2027, 0, 10, 0, 0), 'holding', 'cleared'],
  ['the start day, at night', new Date(2027, 0, 10, 23, 59), 'holding', 'cleared'],
  ['a later day', new Date(2027, 1, 1, 12), 'holding', 'cleared'],
])('flight state on %s', async (_, now, withMissing, allDone) => {
  const { getTalents, getFlightState, getMissingSteps } = await openPage()
  const done = { ...getTalents().find((t) => getMissingSteps(t).length === 0)!, startDate: '2027-01-10' }
  const missing = { ...done, steps: { ...done.steps, security: 'blocked', galley: 'in_progress' } } as typeof done
  vi.setSystemTime(now)

  expect(getFlightState(missing)).toBe(withMissing)
  expect(getMissingSteps(missing)).toEqual(['security', 'galley'])
  expect(getFlightState(done)).toBe(allDone)
  expect(getFlightState({ ...done, takeoffPlayed: true })).toBe('departed')
})

test('open screens are told about changes until they stop listening', async () => {
  const { getCurrentTalent, setStep, subscribe } = await openPage()
  const { id } = getCurrentTalent()
  const listener = vi.fn()
  const stop = subscribe(listener)

  setStep(id, 'gate', 'done')
  expect(listener).toHaveBeenCalledTimes(1)
  stop()
  setStep(id, 'gate', 'pending')
  expect(listener).toHaveBeenCalledTimes(1)
})

test('resetting restores the original profiles with fresh dates', async () => {
  const page = await openPage()
  const original = page.getTalents()
  page.setStep(original[0].id, 'gate', 'done')
  page.setCurrentTalent(original[2].id)
  vi.setSystemTime(new Date(2027, 2, 1, 9))
  page.resetDemo()

  const withoutDates = (talents: typeof original) => talents.map((t) => ({ ...t, startDate: '' }))
  const reloaded = await openPage()
  expect(withoutDates(reloaded.getTalents())).toEqual(withoutDates(original))
  expect(reloaded.getTalents()[1].startDate).toBe('2027-03-01')
  expect(reloaded.getCurrentTalent().id).toBe(original[0].id)
})

test.each<[string, (json: string) => string]>([
  ['not JSON', (json) => json.slice(0, 50)],
  ['null', () => 'null'],
  ['from an older version', (json) => json.replace('"version":2', '"version":1')],
  ['missing a field', (json) => json.replace('"steps"', '"stages"')],
  ['using an unknown status', (json) => json.replace('"blocked"', '"lost"')],
  ['without talents', () => '{"version":2,"currentId":"","talents":[]}'],
])('starts with the demo profiles when the saved data is %s', async (_, damage) => {
  const page = await openPage()
  const original = page.getTalents()
  page.setAvatar(original[0].id, { top: 'raincoat' })
  const [[key, json]] = saved
  saved.set(key, damage(json))

  expect((await openPage()).getTalents()).toEqual(original)
})

test('works without browser storage', async () => {
  const blocked = () => {
    throw new Error('storage is blocked')
  }
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked })
  const { getTalents, getCurrentTalent, setStep } = await openPage()

  expect(getTalents()).toHaveLength(6)
  setStep(getCurrentTalent().id, 'gate', 'done')
  expect(getCurrentTalent().steps.gate).toBe('done')
})

// Each tab has its own window and its own copy of the module; they share only the saved data.
async function openTab() {
  const window = new EventTarget()
  vi.stubGlobal('window', window)
  const page = await openPage()
  const receive = (key: string, newValue: string | null) =>
    window.dispatchEvent(Object.assign(new Event('storage'), { key, newValue }))
  return { page, receive }
}

test('a change from another tab shows here and is kept by later changes', async () => {
  const { page: here, receive } = await openTab()
  const { page: other } = await openTab()
  const { id } = here.getTalents()[2]
  const listener = vi.fn()
  here.subscribe(listener)

  other.setStep(id, 'security', 'done')
  other.setCurrentTalent(id)
  const [[key, json]] = saved
  const setItem = vi.spyOn(localStorage, 'setItem')
  receive(key, json)

  expect(here.getTalents()).toEqual(other.getTalents())
  expect(here.getCurrentTalent()).toMatchObject({ id, steps: { security: 'done' } })
  expect(listener).toHaveBeenCalledTimes(1)
  expect(setItem).not.toHaveBeenCalled()

  here.setStep(id, 'galley', 'blocked')
  expect((await openPage()).getCurrentTalent()).toMatchObject({ id, steps: { security: 'done', galley: 'blocked' } })
})

test('invalid data and other keys from another tab change nothing', async () => {
  const { page, receive } = await openTab()
  const [[key, json]] = saved
  const before = page.getTalents()
  const listener = vi.fn()
  page.subscribe(listener)
  const setItem = vi.spyOn(localStorage, 'setItem')

  receive(key, null)
  receive(key, json.slice(0, 50))
  receive(key, json.replace('"version":2', '"version":1'))
  receive('another-key', json)

  expect(page.getTalents()).toBe(before)
  expect(listener).not.toHaveBeenCalled()
  expect(setItem).not.toHaveBeenCalled()
})
