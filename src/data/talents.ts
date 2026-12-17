import { clearBestTime, saveBestTime } from './bestTime.ts'

export const STEP_IDS = ['check-in', 'security', 'gate', 'cargo', 'galley'] as const
// The cockpit is an area but not a step: it reflects the other five.
export const AREA_IDS = [...STEP_IDS, 'cockpit'] as const
export const STEP_STATUSES = ['pending', 'in_progress', 'done', 'blocked'] as const
export const LAPTOP_STATUSES = ['preparing', 'in_transit', 'delivered'] as const
const AVATAR_CHOICES = ['skin', 'hairStyle', 'hairColor', 'top', 'bottom', 'shoes', 'accessory'] as const

export type StepId = (typeof STEP_IDS)[number]
export type AreaId = (typeof AREA_IDS)[number]
export type StepStatus = (typeof STEP_STATUSES)[number]
export type LaptopStatus = (typeof LAPTOP_STATUSES)[number]
export type FlightState = 'boarding' | 'ready' | 'holding' | 'cleared' | 'departed'
export type Avatar = Record<(typeof AVATAR_CHOICES)[number], string>

export interface Laptop {
  status: LaptopStatus
  /** Empty until a courier is assigned. */
  courier: string
  /** Empty until the laptop is shipped. */
  trackingNumber: string
}

export interface Talent {
  id: string
  name: string
  role: string
  /** Where the flight goes: a city in Argentina. */
  destination: string
  /** Local calendar day, as YYYY-MM-DD. */
  startDate: string
  steps: Record<StepId, StepStatus>
  laptop: Laptop
  avatar: Avatar
  /** Missing until the visitor saves an avatar: the demo profiles come with a ready-made one. */
  avatarCreated?: boolean
  takeoffPlayed: boolean
  /** When the visitor started the mission, as Date.now(). Missing in the demo profiles. */
  missionStartedAt?: number
  /** How long the mission took, from its first takeoff on. */
  boardedMs?: number
}

interface State {
  version: number
  currentId: string
  talents: Talent[]
}

const STORAGE_KEY = 'taller-airlines'
// Raise it when the saved shape or the demo profiles change: data from another version is replaced by the demo profiles.
const VERSION = 2

function localDay(date: Date, daysLater = 0) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() + daysLater)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`
}

// Every person, courier and tracking number here is invented.
function demoState(): State {
  const today = new Date()
  const talents: Talent[] = [
    {
      id: 'martina-lopez',
      name: 'Martina López',
      role: 'Frontend Engineer',
      destination: 'Buenos Aires',
      startDate: localDay(today, 5),
      steps: { 'check-in': 'done', security: 'in_progress', gate: 'pending', cargo: 'in_progress', galley: 'pending' },
      laptop: { status: 'in_transit', courier: 'Nimbus Parcel', trackingNumber: 'NMB-204817' },
      avatar: { skin: 'tan', hairStyle: 'long', hairColor: 'black', top: 'hoodie', bottom: 'jeans', shoes: 'sneakers', accessory: 'headphones' },
      takeoffPlayed: false,
    },
    {
      id: 'tomas-herrera',
      name: 'Tomás Herrera',
      role: 'Backend Engineer',
      destination: 'Córdoba',
      startDate: localDay(today),
      steps: { 'check-in': 'done', security: 'done', gate: 'done', cargo: 'done', galley: 'done' },
      laptop: { status: 'delivered', courier: 'Paper Kite Post', trackingNumber: 'PKP-550132' },
      avatar: { skin: 'light', hairStyle: 'short', hairColor: 'brown', top: 'shirt', bottom: 'chinos', shoes: 'loafers', accessory: 'glasses' },
      takeoffPlayed: false,
    },
    {
      id: 'camila-sosa',
      name: 'Camila Sosa',
      role: 'Product Designer',
      destination: 'Buenos Aires',
      startDate: localDay(today),
      steps: { 'check-in': 'done', security: 'blocked', gate: 'done', cargo: 'in_progress', galley: 'done' },
      laptop: { status: 'in_transit', courier: 'Cloudhop Couriers', trackingNumber: 'CHC-718406' },
      avatar: { skin: 'dark', hairStyle: 'curly', hairColor: 'black', top: 'blazer', bottom: 'skirt', shoes: 'boots', accessory: 'scarf' },
      takeoffPlayed: false,
    },
    {
      id: 'facundo-diaz',
      name: 'Facundo Díaz',
      role: 'QA Engineer',
      destination: 'Córdoba',
      startDate: localDay(today, 3),
      steps: { 'check-in': 'done', security: 'done', gate: 'done', cargo: 'done', galley: 'done' },
      laptop: { status: 'delivered', courier: 'Nimbus Parcel', trackingNumber: 'NMB-204590' },
      avatar: { skin: 'tan', hairStyle: 'bun', hairColor: 'red', top: 't-shirt', bottom: 'shorts', shoes: 'sneakers', accessory: 'cap' },
      takeoffPlayed: false,
    },
    {
      id: 'agustina-romero',
      name: 'Agustina Romero',
      role: 'Data Analyst',
      destination: 'Córdoba',
      startDate: localDay(today, 14),
      steps: { 'check-in': 'pending', security: 'pending', gate: 'pending', cargo: 'pending', galley: 'pending' },
      laptop: { status: 'preparing', courier: '', trackingNumber: '' },
      avatar: { skin: 'light', hairStyle: 'short', hairColor: 'blonde', top: 'hoodie', bottom: 'skirt', shoes: 'sandals', accessory: 'none' },
      takeoffPlayed: false,
    },
    {
      id: 'lautaro-medina',
      name: 'Lautaro Medina',
      role: 'Project Manager',
      destination: 'Buenos Aires',
      startDate: localDay(today, 8),
      steps: { 'check-in': 'done', security: 'done', gate: 'in_progress', cargo: 'blocked', galley: 'pending' },
      laptop: { status: 'preparing', courier: 'Paper Kite Post', trackingNumber: '' },
      avatar: { skin: 'medium', hairStyle: 'bald', hairColor: 'gray', top: 'shirt', bottom: 'jeans', shoes: 'loafers', accessory: 'glasses' },
      takeoffPlayed: false,
    },
  ]
  return { version: VERSION, currentId: talents[0].id, talents }
}

// The talent of the name that the visitor typed. The others receive this id and never the name, and everyone who typed
// one has the same id: for another visitor, show a generic label instead of the name saved here.
export const VISITOR_ID = 'visitor'

export const TALENT_IDS = [...demoState().talents.map(({ id }) => id), VISITOR_ID]

// May throw on badly shaped data; parse() treats that as invalid too.
function isValid(saved: any): saved is State {
  return (
    saved.version === VERSION &&
    saved.talents.some((t: any) => t.id === saved.currentId) &&
    saved.talents.every(
      (t: any) =>
        [t.id, t.name, t.role, t.destination, t.laptop.courier, t.laptop.trackingNumber].every((v) => typeof v === 'string') &&
        /^\d{4}-\d{2}-\d{2}$/.test(t.startDate) &&
        STEP_IDS.every((step) => STEP_STATUSES.includes(t.steps[step])) &&
        LAPTOP_STATUSES.includes(t.laptop.status) &&
        (t.steps.cargo === 'done') === (t.laptop.status === 'delivered') &&
        AVATAR_CHOICES.every((choice) => typeof t.avatar[choice] === 'string') &&
        typeof t.takeoffPlayed === 'boolean' &&
        [t.missionStartedAt, t.boardedMs].every((v) => v === undefined || typeof v === 'number'),
    )
  )
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage unavailable or full: the demo keeps working in memory.
  }
}

function parse(json: string | null): State | undefined {
  try {
    const saved = JSON.parse(json!)
    if (isValid(saved)) return saved
  } catch {
    // Corrupt data is the same as no data.
  }
}

function load(): State {
  try {
    return parse(localStorage.getItem(STORAGE_KEY)) ?? demoState()
  } catch {
    // Storage unavailable: start with the demo profiles.
    return demoState()
  }
}

let state = load()
// Saved right away so the start dates stay fixed from the first visit.
save()

const listeners = new Set<() => void>()

function update(next: State) {
  state = next
  save()
  listeners.forEach((listener) => listener())
}

// Browsers send this event only to the other tabs. Saving in response would make two tabs echo each other.
globalThis.window?.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return
  const next = parse(event.newValue)
  if (!next) return
  state = next
  listeners.forEach((listener) => listener())
})

function updateTalent(id: string, change: (talent: Talent) => Partial<Talent>) {
  update({ ...state, talents: state.talents.map((t) => (t.id === id ? { ...t, ...change(t) } : t)) })
}

/** Calls the listener after every change, made here or in another tab. Returns the function that stops it. */
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// Changes replace the changed objects, so these getters work as useSyncExternalStore snapshots.
export function getTalents() {
  return state.talents
}

export function getCurrentTalent() {
  return state.talents.find((t) => t.id === state.currentId)!
}

export function setCurrentTalent(id: Talent['id']) {
  update({ ...state, currentId: id })
}

/** Makes the typed name a talent of its own, in the place of the one typed before, and the current one. */
export function createVisitor(name: string) {
  const visitor: Talent = {
    id: VISITOR_ID,
    name: name.trim(),
    role: 'New talent',
    destination: 'Buenos Aires',
    startDate: localDay(new Date(), 7),
    steps: { 'check-in': 'pending', security: 'pending', gate: 'pending', cargo: 'pending', galley: 'pending' },
    laptop: { status: 'preparing', courier: '', trackingNumber: '' },
    avatar: { skin: 'medium', hairStyle: 'short', hairColor: 'brown', top: 'hoodie', bottom: 'jeans', shoes: 'sneakers', accessory: 'none' },
    takeoffPlayed: false,
  }
  update({ ...state, currentId: VISITOR_ID, talents: [...state.talents.filter((t) => t.id !== VISITOR_ID), visitor] })
}

/** Cargo is done exactly when the laptop is delivered, so changing it can also move the laptop. */
export function setStep(id: Talent['id'], step: StepId, status: StepStatus) {
  updateTalent(id, ({ steps, laptop }) => {
    let laptopStatus = laptop.status
    if (step === 'cargo') {
      if (status === 'done') laptopStatus = 'delivered'
      else if (laptopStatus === 'delivered') laptopStatus = laptop.trackingNumber ? 'in_transit' : 'preparing'
    }
    return { steps: { ...steps, [step]: status }, laptop: { ...laptop, status: laptopStatus } }
  })
}

/** Delivering the laptop completes cargo; taking it out of delivered puts cargo back in progress. */
export function setLaptop(id: Talent['id'], changes: Partial<Laptop>) {
  updateTalent(id, ({ steps, laptop: previous }) => {
    const laptop = { ...previous, ...changes }
    let cargo = steps.cargo
    if (laptop.status === 'delivered') cargo = 'done'
    else if (cargo === 'done') cargo = 'in_progress'
    return { laptop, steps: { ...steps, cargo } }
  })
}

export function setAvatar(id: Talent['id'], changes: Partial<Avatar>) {
  updateTalent(id, ({ avatar }) => ({ avatar: { ...avatar, ...changes }, avatarCreated: true }))
}

export function markTakeoffPlayed(id: Talent['id']) {
  updateTalent(id, () => ({ takeoffPlayed: true }))
}

/** The five-stamp mission from zero: every step pending, with the laptop and the flight to match, and its clock at zero. */
export function startMission(id: Talent['id']) {
  updateTalent(id, ({ laptop }) => ({
    steps: { 'check-in': 'pending', security: 'pending', gate: 'pending', cargo: 'pending', galley: 'pending' },
    laptop: { ...laptop, status: 'preparing' },
    takeoffPlayed: false,
    missionStartedAt: Date.now(),
    boardedMs: undefined,
  }))
}

/** Stops the clock of the mission. Taking off again does not change the time. */
export function finishMission(id: Talent['id']) {
  updateTalent(id, ({ missionStartedAt, boardedMs }) => {
    if (missionStartedAt === undefined || boardedMs !== undefined) return {}
    const time = Date.now() - missionStartedAt
    saveBestTime(time)
    return { boardedMs: time }
  })
}

export function resetDemo() {
  clearBestTime()
  update(demoState())
}

export function getMissingSteps(talent: Talent) {
  return STEP_IDS.filter((step) => talent.steps[step] !== 'done')
}

/** Where the mission goes next: the first area without a stamp, or the cockpit with the five. */
export function getNextArea(talent: Talent): AreaId {
  return getMissingSteps(talent)[0] ?? 'cockpit'
}

export function getFlightState(talent: Talent): FlightState {
  if (talent.takeoffPlayed) return 'departed'
  const started = talent.startDate <= localDay(new Date())
  if (getMissingSteps(talent).length > 0) return started ? 'holding' : 'boarding'
  return started ? 'cleared' : 'ready'
}
