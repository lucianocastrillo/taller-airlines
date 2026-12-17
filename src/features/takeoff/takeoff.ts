import * as talents from '../../data/talents.ts'

const CHECK_MS = 1000

// With others, it is the shared one: the avatars of everyone else online.
type Playing = { talent: talents.Talent; automatic: boolean; stamped?: boolean; others?: talents.Avatar[] }

let playing: Playing | null = null
const listeners = new Set<() => void>()

/** Calls the listener when a takeoff starts or closes. Returns the function that stops it. */
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The takeoff on the screen, or null. */
export function getPlaying() {
  return playing
}

function setPlaying(next: Playing | null) {
  playing = next
  listeners.forEach((listener) => listener())
}

/** Plays it for the current talent without changing the flight state. */
export function previewTakeoff() {
  setPlaying({ talent: talents.getCurrentTalent(), automatic: false })
}

/** The takeoff earned with the five stamps, which ends the mission. Like the preview, it does not change the flight state. */
export function stampedTakeoff() {
  talents.finishMission(talents.getCurrentTalent().id)
  setPlaying({ talent: talents.getCurrentTalent(), automatic: false, stamped: true })
}

/** The one for everyone online. It does not interrupt another, and like the preview it changes nothing in the flight. */
export function sharedTakeoff(others: talents.Avatar[]) {
  if (!playing) setPlaying({ talent: talents.getCurrentTalent(), automatic: false, others })
}

/** The sequence reached its end. It may stay on the screen. */
export function endTakeoff() {
  if (playing?.automatic) talents.markTakeoffPlayed(playing.talent.id)
}

/** Skipping it counts as its end. */
export function closeTakeoff() {
  endTakeoff()
  setPlaying(null)
}

/** Until the returned function is called, takeoff plays by itself as soon as the current flight is cleared. */
export function watchFlight() {
  function check() {
    const talent = talents.getCurrentTalent()
    if (!playing && talents.getFlightState(talent) === 'cleared') setPlaying({ talent, automatic: true })
  }
  check()
  const stop = talents.subscribe(check)
  // Nothing announces that the start date has arrived.
  const timer = setInterval(check, CHECK_MS)
  return () => {
    stop()
    clearInterval(timer)
    // Leaving the game is not skipping: an automatic takeoff plays on the next visit.
    playing = null
  }
}
