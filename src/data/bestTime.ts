// The best mission of this device, whoever the talent was. Apart from their data, so it never travels with it.
const STORAGE_KEY = 'taller-airlines-best-time'

/** In milliseconds, or undefined without one. Anything unreadable is the same as none. */
export function loadBestTime() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    if (typeof saved === 'number' && saved >= 0) return saved
  } catch {
    // Corrupt, or storage unavailable.
  }
}

/** A slower time does not replace it. */
export function saveBestTime(time: number) {
  if (time >= (loadBestTime() ?? Infinity)) return
  try {
    localStorage.setItem(STORAGE_KEY, String(time))
  } catch {
    // Storage unavailable or full: there is no best time.
  }
}

export function clearBestTime() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage unavailable: there was none.
  }
}
