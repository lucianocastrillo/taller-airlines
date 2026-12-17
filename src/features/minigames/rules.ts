// The rules of the five mini-games, without anything of the screen. They have no chance in them: the same actions at
// the same times always end the same way. Times are in milliseconds from the start of the attempt.

type Missed = { missed: string }

export type Rules<State, Action> = {
  title: string
  how: string
  limit: number
  start: State
  // What the action leads to. Returning the same state ignores it.
  act: (state: State, action: Action, time: number) => State | 'won' | Missed
  // Why it is missed at this time without doing anything, before the limit.
  missedAt?: (state: State, time: number) => string | undefined
  // What is going on, for who plays by ear.
  say: (state: State, time: number) => string
}

export type Round<State> = { state: State; time: number; won?: boolean; missed?: string }

export function perform<State, Action>(rules: Rules<State, Action>, round: Round<State>, action: Action): Round<State> {
  if (round.won || round.missed) return round
  const next = rules.act(round.state, action, round.time)
  if (next === 'won') return { ...round, won: true }
  if (typeof next === 'object' && next !== null && 'missed' in next) return { ...round, missed: next.missed }
  return { ...round, state: next }
}

export function advance<State, Action>(rules: Rules<State, Action>, round: Round<State>, ms: number): Round<State> {
  if (round.won || round.missed) return round
  const time = Math.min(round.time + ms, rules.limit)
  const missed = rules.missedAt?.(round.state, time) ?? (time === rules.limit ? 'Time is up.' : undefined)
  return { ...round, time, missed }
}

// Check-in: the contract first, then each document in its slot.

export const documents = {
  id: { name: 'ID card', slot: 'identity' },
  diploma: { name: 'Diploma', slot: 'studies' },
  bank: { name: 'Bank form', slot: 'payments' },
} as const
export type DocumentId = keyof typeof documents
export const slots = { payments: 'Payments', identity: 'Identity', studies: 'Studies' } as const
export type SlotId = keyof typeof slots

type CheckInState = { signed: boolean; placed: DocumentId[]; held: DocumentId | null }
type CheckInAction = { type: 'sign' } | { type: 'pick'; document: DocumentId } | { type: 'drop'; document: DocumentId; slot: SlotId }

export const checkInRules: Rules<CheckInState, CheckInAction> = {
  title: 'Papers, please!',
  how: 'Sign the contract. Then drag each document to its slot, or pick it and choose the slot.',
  limit: 15_000,
  start: { signed: false, placed: [], held: null },
  act(state, action) {
    if (action.type === 'sign') return { ...state, signed: true }
    if (!state.signed || state.placed.includes(action.document)) return state
    if (action.type === 'pick') return { ...state, held: action.document }
    const { name, slot } = documents[action.document]
    if (slot !== action.slot) return { missed: `The ${name} does not go in ${slots[action.slot]}.` }
    const placed = [...state.placed, action.document]
    return placed.length === Object.keys(documents).length ? 'won' : { ...state, placed, held: null }
  },
  say({ signed, placed, held }) {
    if (!signed) return 'The contract is waiting for you.'
    if (held) return `${documents[held].name} in hand. Which slot?`
    return placed.length === 0 ? 'Signed! Now the 3 documents.' : `${placed.length} of 3 documents in place.`
  },
}

// Security: a step each time, only with the green light.

export const WALK_STEPS = 8
const RED_MS = 1500
const GREEN_MS = 2000

export const isGreen = (time: number) => time % (RED_MS + GREEN_MS) >= RED_MS

export const securityRules: Rules<{ steps: number; sentBack: boolean }, 'step'> = {
  title: 'Walk through the scanner',
  how: 'Walk only while the light is green. A step on red sends you back.',
  limit: 14_000,
  start: { steps: 0, sentBack: false },
  act({ steps }, _, time) {
    if (!isGreen(time)) return { steps: 0, sentBack: true }
    return steps + 1 === WALK_STEPS ? 'won' : { steps: steps + 1, sentBack: false }
  },
  say({ sentBack }, time) {
    if (isGreen(time)) return 'Green light. Walk!'
    return sentBack ? 'Red light! Back to the start.' : 'Red light. Wait.'
  },
}

// Gate: three calls, each shorter than the one before.

const calls = [
  { from: 1500, to: 4000 },
  { from: 5500, to: 7500 },
  { from: 9000, to: 10_500 },
]

export const isRinging = (answered: number, time: number) => time >= calls[answered].from && time < calls[answered].to

export const gateRules: Rules<{ answered: number }, 'answer'> = {
  title: 'Answer the welcome call',
  how: 'Tap the phone while it rings, 3 times in a row. Each call is shorter.',
  limit: 10_500,
  start: { answered: 0 },
  act(state, _, time) {
    if (!isRinging(state.answered, time)) return state
    return state.answered + 1 === calls.length ? 'won' : { answered: state.answered + 1 }
  },
  missedAt: ({ answered }, time) => (time >= calls[answered].to ? 'The phone stopped ringing.' : undefined),
  say: ({ answered }, time) => (isRinging(answered, time) ? 'Ring, ring! Answer it!' : 'Wait for it to ring…'),
}

// Cargo: the belt brings bags, and the laptop box three times. Places on it are in art pixels.

export const BELT_WIDTH = 136
export const HOOK = { x: BELT_WIDTH / 2, reach: 22 }
const ITEM_HALF = 16
const ITEM_EVERY_MS = 1300
const MS_PER_PIXEL = 24
const belt = ['bag', 'bag', 'laptop', 'bag', 'bag', 'laptop', 'bag', 'laptop', 'bag', 'bag', 'bag'] as const

/** What is on the belt, each with the place of its middle. */
export function itemsAt(time: number) {
  return belt.flatMap((kind, i) => {
    const x = Math.floor((time - i * ITEM_EVERY_MS) / MS_PER_PIXEL) - ITEM_HALF
    return x >= -ITEM_HALF && x <= BELT_WIDTH + ITEM_HALF ? [{ kind, x, key: i }] : []
  })
}

export const containers = { baggage: 'Baggage', laptops: 'Laptops', mail: 'Mail' } as const
export type ContainerId = keyof typeof containers

// Catching is at a place of the belt: under the hook with its button, or wherever it is touched.
type CargoAction = { type: 'catch'; x: number; reach: number } | { type: 'load'; container: ContainerId }

export const cargoRules: Rules<{ caught: boolean }, CargoAction> = {
  title: 'Catch the laptop box',
  how: 'Catch only the laptop box under the hook. Then load it.',
  limit: 14_000,
  start: { caught: false },
  act(state, action, time) {
    if (action.type === 'load') {
      if (!state.caught) return state
      return action.container === 'laptops' ? 'won' : { missed: `Wrong container: ${containers[action.container]}.` }
    }
    if (state.caught) return state
    const distance = (item: { x: number }) => Math.abs(item.x - action.x)
    const [item] = itemsAt(time).toSorted((a, b) => distance(a) - distance(b))
    if (!item || distance(item) > action.reach) return state
    return item.kind === 'laptop' ? { caught: true } : { missed: 'That was a bag.' }
  },
  say({ caught }, time) {
    if (caught) return 'Got it! Load it into its container.'
    const item = itemsAt(time).find(({ x }) => Math.abs(x - HOOK.x) <= HOOK.reach)
    if (!item) return 'Here it comes…'
    return item.kind === 'laptop' ? 'Laptop box under the hook. Catch it!' : 'A bag under the hook. Let it go.'
  },
}

// Galley: yerba, water and straw, with a kettle that goes from boiling to just right and back.

const BOILING_MS = 2000
const HOT_MS = 2000

export const isBoiling = (time: number) => time % (BOILING_MS + HOT_MS) < BOILING_MS

const recipe = ['yerba', 'water', 'straw'] as const
export type Ingredient = (typeof recipe)[number]

export const galleyRules: Rules<{ added: number }, Ingredient> = {
  title: 'Prepare the mate',
  how: 'Yerba first, then hot water, then the straw. Never pour boiling water: wait until it cools.',
  limit: 12_000,
  start: { added: 0 },
  act({ added }, ingredient, time) {
    if (ingredient !== recipe[added]) return { missed: 'That was not the next step.' }
    if (ingredient === 'water' && isBoiling(time)) return { missed: 'The water was boiling.' }
    return added + 1 === recipe.length ? 'won' : { added: added + 1 }
  },
  say({ added }, time) {
    if (added === 0) return 'An empty mate. What goes first?'
    if (added === 2) return 'Almost there. What is missing?'
    return isBoiling(time) ? 'The water is boiling. Wait.' : 'The water is just right. Pour it!'
  },
}
