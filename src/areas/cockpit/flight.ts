import { getFlightState, type Talent } from '../../data/talents.ts'

const MINUTE_MS = 60_000
const DAY_MS = 24 * 60 * MINUTE_MS

/** The flight state and, only while the start date is ahead, the time left. */
export function readFlight(talent: Talent) {
  // Taken before the state: if midnight falls between the two, the state already hides the countdown.
  const now = new Date()
  const state = getFlightState(talent)
  return { state, countdown: state === 'boarding' || state === 'ready' ? timeLeft(talent.startDate, now) : null }
}

// In calendar days. The day before, in hours and minutes.
function timeLeft(startDate: Talent['startDate'], now: Date) {
  const start = new Date(`${startDate}T00:00`).getTime()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  // Rounded because a day with a clock change does not have 24 hours.
  const days = Math.round((start - today) / DAY_MS)
  if (days > 1) return `${days} days`
  const minutes = Math.ceil((start - now.getTime()) / MINUTE_MS)
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}
