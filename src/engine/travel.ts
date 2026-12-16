import { areas } from './areas.ts'
import { player } from './player.ts'
import type { AreaId, Facing, Tile } from './room.ts'
import { sameTile } from './route.ts'

// What each half of the transition takes: covering the old room, then uncovering the new one.
export const COVER_MS = 240
const STORAGE_KEY = 'taller-airlines-area'

function load(): AreaId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && Object.hasOwn(areas, saved)) return saved as AreaId
  } catch {
    // Storage unavailable: the journey starts at its first area.
  }
  return 'check-in'
}

let area = load()
let phase: 'covering' | 'uncovering' | null = null
const listeners = new Set<() => void>()

/** Calls the listener when the area or the phase changes. Returns the function that stops it. */
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getArea() {
  return area
}

/** The half of the transition in course, or null. Until it ends, clicks, arrow keys and other jumps do nothing. */
export function getPhase() {
  return phase
}

/** Jumps to the entry of another area. */
export function travelTo(to: AreaId) {
  if (to !== area) change(to, { ...areas[to].room.entry, facing: 'SW' })
}

function setPhase(next: typeof phase) {
  phase = next
  listeners.forEach((listener) => listener())
}

function change(to: AreaId, spot: Tile & { facing: Facing }) {
  if (phase) return
  // Reduced motion keeps the timers, at zero: the room never changes in the middle of drawing a frame.
  const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : COVER_MS
  setPhase('covering')
  setTimeout(() => {
    area = to
    player.enter(areas[to].room, spot, spot.facing)
    try {
      localStorage.setItem(STORAGE_KEY, to)
    } catch {
      // Storage unavailable or full: a reload starts at the first area.
    }
    setPhase('uncovering')
    setTimeout(() => setPhase(null), ms)
  }, ms)
}

const { room } = areas[area]
player.enter(room, room.entry, 'SW')
player.onArrive((tile) => {
  const door = areas[area].room.doors.find((door) => sameTile(door, tile))
  if (door) change(door.to, areas[door.to].room.doors.find((back) => back.to === area)!)
})
