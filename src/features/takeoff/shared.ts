import { getOnline, listen, myId, send, subscribe as subscribeToOnline } from '../../live/live.ts'
import type { Visitor } from '../../live/contract.ts'
import { nameOf } from '../../live/people.ts'
import { getPlaying, sharedTakeoff } from './takeoff.ts'

// The takeoff that anyone starts for everyone online. No server counts the 2 minutes: each game does, by its own clock,
// on its button and on what it receives. Only how long ago it started travels, so clocks that differ change nothing.

export const COUNTDOWN_MS = 5000
// A takeoff that arrives sooner than this after the last one is ignored.
export const LIMIT_MS = 120_000
// The button waits a little more, so the next takeoff is not too soon for someone whom the last one reached late.
const MARGIN_MS = 1000
const CHECK_MS = 200
// Between one person who could answer and the next.
const ANSWER_MS = 300

let startedAt = -Infinity
// While it counts down for this visitor: who started it and everyone online then.
let countdown: { name: string; online: Visitor[] } | null = null
const listeners = new Set<() => void>()

const elapsed = () => performance.now() - startedAt

function notify() {
  listeners.forEach((listener) => listener())
}

/** Calls the listener when any of what is below can have changed. Returns the function that stops it. */
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The seconds until the button can be pressed, or 0. */
export function getWait() {
  return Math.ceil(Math.max(0, Math.min(LIMIT_MS, LIMIT_MS + MARGIN_MS - elapsed())) / 1000)
}

/** Who started the one that counts down, or null. */
export function getStarter() {
  return countdown && countdown.name
}

/** The seconds until it plays. */
export function getCountdown() {
  return Math.max(1, Math.ceil((COUNTDOWN_MS - elapsed()) / 1000))
}

function begin(name: string) {
  startedAt = performance.now()
  // Whoever is watching another takeoff misses this one.
  countdown = getPlaying() ? null : { name, online: getOnline() ?? [] }
  notify()
}

/** Starts it for everyone online, this visitor included. */
export function startShared() {
  if (!getOnline() || getWait()) return
  // After many messages in a row the next one has to wait.
  if (send('takeoff', { ago: 0 })) begin('You')
  else setTimeout(startShared, CHECK_MS)
}

/** The one that counts down does not play for this visitor. */
export function stayHere() {
  countdown = null
  notify()
}

/** Until the returned function is called, the takeoffs of the others count down and play here too. */
export function watchShared() {
  let known: Set<string> | null = null
  let answerTimer: ReturnType<typeof setTimeout> | undefined

  function check() {
    if (countdown && elapsed() >= COUNTDOWN_MS) {
      const others = countdown.online.filter(({ id }) => id !== myId)
      countdown = null
      sharedTakeoff(others.map(({ avatar }) => avatar))
    }
    notify()
  }

  // Tells how long ago it started to whoever was not here. One answer is enough for everyone, so each waits for their
  // turn and gives it up when another answers.
  function answerSoon() {
    if (answerTimer || elapsed() >= LIMIT_MS) return
    const turn = [...known!].sort().indexOf(myId) + 1
    answerTimer = setTimeout(() => {
      answerTimer = undefined
      if (elapsed() < LIMIT_MS) send('takeoff', { ago: Math.round(elapsed()) })
    }, turn * ANSWER_MS)
  }

  function readOnline() {
    const online = getOnline()
    const before = known
    known = online && new Set(online.map(({ id }) => id))
    if (!online) return
    // Asking is for a connection that was lost for a moment: for the others, this visitor never left.
    if (!before) send('takeoff', { ago: null })
    else if (online.some(({ id }) => !before.has(id))) answerSoon()
  }

  const stops = [
    subscribeToOnline(readOnline),
    listen('takeoff', (from, { ago }) => {
      if (ago === null) answerSoon()
      else if (ago === 0) {
        if (elapsed() >= LIMIT_MS) begin(nameOf(from))
      } else {
        clearTimeout(answerTimer)
        answerTimer = undefined
        // One that counts down here was started before this answer came, too soon after the one it tells of.
        const tooSoon = countdown && ago - elapsed() > MARGIN_MS
        if (ago >= LIMIT_MS || (elapsed() < LIMIT_MS && !tooSoon)) return
        startedAt = performance.now() - ago
        stayHere()
      }
    }),
  ]
  const timer = setInterval(check, CHECK_MS)
  return () => {
    stops.forEach((stop) => stop())
    clearTimeout(answerTimer)
    clearInterval(timer)
    countdown = null
  }
}
