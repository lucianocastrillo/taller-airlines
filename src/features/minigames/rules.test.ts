import { expect, test } from 'vitest'
import {
  advance,
  cargoRules,
  checkInRules,
  galleyRules,
  gateRules,
  HOOK,
  isBoiling,
  isGreen,
  isRinging,
  itemsAt,
  perform,
  securityRules,
  WALK_STEPS,
  type Round,
  type Rules,
} from './rules.ts'

// Plays an attempt: each action at its time, and then until the given time. It goes in frames, as the screen does.
function play<State, Action>(rules: Rules<State, Action>, actions: [number, Action][], until = 0) {
  let round: Round<State> = { state: rules.start, time: 0 }
  const wait = (time: number) => {
    while (round.time < time && !round.won && !round.missed) round = advance(rules, round, Math.min(16, time - round.time))
  }
  for (const [time, action] of actions) {
    wait(time)
    round = perform(rules, round, action)
  }
  wait(until)
  return round
}

const games: Rules<any, any>[] = [checkInRules, securityRules, gateRules, cargoRules, galleyRules]

test('every game takes from 10 to 15 seconds, and doing nothing misses it', () => {
  for (const rules of games) {
    expect(rules.limit).toBeGreaterThanOrEqual(10_000)
    expect(rules.limit).toBeLessThanOrEqual(15_000)
    const { won, missed } = play(rules, [], rules.limit)
    expect([won, typeof missed]).toEqual([undefined, 'string'])
  }
})

test('after the end nothing changes the result', () => {
  const missed = play(galleyRules, [[0, 'straw']])
  expect(perform(galleyRules, missed, 'yerba')).toBe(missed)
  expect(advance(galleyRules, missed, 1000)).toBe(missed)
})

const papers = [
  [2, { type: 'drop', document: 'bank', slot: 'payments' }],
  [3, { type: 'pick', document: 'id' }],
  [4, { type: 'drop', document: 'id', slot: 'identity' }],
  [5, { type: 'drop', document: 'diploma', slot: 'studies' }],
] as Parameters<typeof play<typeof checkInRules.start, Parameters<typeof checkInRules.act>[1]>>[1]

test('check-in: the contract and the three documents, in any order, win', () => {
  expect(play(checkInRules, [[1, { type: 'sign' }], ...papers]).won).toBe(true)
  // Without the signature the documents stay where they are.
  expect(play(checkInRules, papers)).toMatchObject({ state: checkInRules.start, time: 5 })
})

test('check-in: a wrong slot misses, and so does the end of the time with a document left', () => {
  expect(play(checkInRules, [[1, { type: 'sign' }], [2, { type: 'drop', document: 'id', slot: 'studies' }]]).missed).toBe(
    'The ID card does not go in Studies.',
  )
  expect(play(checkInRules, [[1, { type: 'sign' }], ...papers.slice(0, 3)], 15_000).missed).toBe('Time is up.')
})

test('security: steps on green win, and one on red goes back to the start of the same attempt', () => {
  const steps = (from: number, count: number) => Array.from({ length: count }, (_, i): [number, 'step'] => [from + i * 100, 'step'])
  expect([isGreen(1499), isGreen(1500), isGreen(3499), isGreen(3500)]).toEqual([false, true, true, false])
  expect(play(securityRules, steps(1500, WALK_STEPS)).won).toBe(true)
  const back = play(securityRules, [...steps(1500, WALK_STEPS - 1), [3500, 'step']])
  expect(back).toEqual({ state: { steps: 0, sentBack: true }, time: 3500 })
  expect(play(securityRules, [...steps(1500, WALK_STEPS - 1), [3500, 'step'], ...steps(5000, WALK_STEPS)]).won).toBe(true)
})

test('gate: three calls in a row win, each shorter, and one missed is the end', () => {
  expect(play(gateRules, [[3999, 'answer'], [7499, 'answer'], [10_499, 'answer']]).won).toBe(true)
  const ringing = [0, 1, 2].map((answered) => Array.from({ length: gateRules.limit }, (_, time) => time).filter((time) => isRinging(answered, time)).length)
  expect(ringing).toEqual([2500, 2000, 1500])
  expect(play(gateRules, [], 4000).missed).toBe('The phone stopped ringing.')
  expect(play(gateRules, [[2000, 'answer']], 7500).missed).toBe('The phone stopped ringing.')
  expect(play(gateRules, [[2000, 'answer'], [6000, 'answer']], 10_500).missed).toBe('The phone stopped ringing.')
  // A tap while it is silent does nothing, so tapping all the time is not needed, nor a miss.
  expect(play(gateRules, [[100, 'answer']]).state.answered).toBe(0)
})

// The first time that something of the kind is under the hook.
function underTheHook(kind: 'bag' | 'laptop') {
  let time = 0
  while (!itemsAt(time).some((item) => item.kind === kind && item.x === HOOK.x)) time++
  return time
}
const hook = { type: 'catch', ...HOOK } as const

test('cargo: the laptop box in the container of the laptops wins', () => {
  const time = underTheHook('laptop')
  expect(play(cargoRules, [[time, hook], [time + 500, { type: 'load', container: 'laptops' }]]).won).toBe(true)
  for (const container of ['baggage', 'mail'] as const) {
    expect(play(cargoRules, [[time, hook], [time + 500, { type: 'load', container }]]).missed).toContain('Wrong container')
  }
})

test('cargo: a bag misses, and an empty place or an empty hook does nothing', () => {
  expect(play(cargoRules, [[underTheHook('bag'), hook]]).missed).toBe('That was a bag.')
  expect(play(cargoRules, [[0, hook], [100, { type: 'load', container: 'laptops' }]])).toMatchObject({ state: { caught: false }, time: 100 })
})

test('galley: yerba, hot water and straw win in that order only', () => {
  expect([isBoiling(1999), isBoiling(2000), isBoiling(3999), isBoiling(4000)]).toEqual([true, false, false, true])
  expect(play(galleyRules, [[100, 'yerba'], [2000, 'water'], [2100, 'straw']]).won).toBe(true)
  for (const order of [['water'], ['straw'], ['yerba', 'straw'], ['yerba', 'yerba']] as const) {
    expect(play(galleyRules, order.map((ingredient, i) => [2000 + i, ingredient])).missed).toBe('That was not the next step.')
  }
  expect(play(galleyRules, [[100, 'yerba'], [1999, 'water']]).missed).toBe('The water was boiling.')
})
