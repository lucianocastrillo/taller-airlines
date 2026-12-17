const STORAGE_KEY = 'taller-airlines-muted'

export function loadMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    // Storage unavailable: sound starts on.
    return false
  }
}

export function saveMuted(muted: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, String(muted))
  } catch {
    // Storage unavailable or full: the choice lasts until the takeoff closes.
  }
}

export type Sound = ReturnType<typeof createSound>

// Every sound is made here, from oscillators and noise.
export function createSound() {
  const context = new AudioContext()
  const output = context.createGain()
  output.connect(context.destination)

  // A note that starts at once and fades out. Times are in seconds.
  function note(type: OscillatorType, frequency: number, delay: number, length: number, volume: number) {
    const start = context.currentTime + delay
    const oscillator = context.createOscillator()
    oscillator.type = type
    oscillator.frequency.value = frequency
    const gain = context.createGain()
    gain.gain.setValueAtTime(volume, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + length)
    oscillator.connect(gain).connect(output)
    oscillator.start(start)
    oscillator.stop(start + length)
  }

  const sounds = {
    ding() {
      note('sine', 784, 0, 1.4, 0.3)
      note('sine', 1568, 0, 0.7, 0.08)
    },
    // Filtered noise that opens up along the runway and fades to the wind outside the cabin.
    engine() {
      const start = context.currentTime
      const buffer = context.createBuffer(1, 2 * context.sampleRate, context.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      const noise = context.createBufferSource()
      noise.buffer = buffer
      noise.loop = true
      const filter = context.createBiquadFilter()
      filter.frequency.setValueAtTime(120, start)
      filter.frequency.exponentialRampToValueAtTime(1400, start + 3)
      filter.frequency.exponentialRampToValueAtTime(500, start + 5)
      const gain = context.createGain()
      gain.gain.setValueAtTime(0.02, start)
      gain.gain.linearRampToValueAtTime(0.35, start + 2.5)
      gain.gain.linearRampToValueAtTime(0.12, start + 5)
      gain.gain.linearRampToValueAtTime(0, start + 9)
      noise.connect(filter).connect(gain).connect(output)
      noise.start(start)
      noise.stop(start + 9)
    },
    // A low thud and the click of the rubber on the paper.
    stamp() {
      note('square', 82, 0, 0.18, 0.3)
      note('triangle', 330, 0.02, 0.08, 0.25)
    },
    fanfare() {
      for (const [i, frequency] of [523, 659, 784, 1047].entries()) note('triangle', frequency, i * 0.14, i === 3 ? 1.2 : 0.3, 0.25)
    },
  }

  return {
    play(name: keyof typeof sounds) {
      // While the browser blocks sound its clock stands still: what starts now would pile up and play later.
      if (context.state === 'running') sounds[name]()
    },
    setMuted(muted: boolean) {
      output.gain.value = muted ? 0 : 1
    },
    /** Call it from a click, which is when a browser that blocks sound allows it. */
    unblock() {
      // Rejected when the takeoff closes first.
      context.resume().catch(() => {})
    },
    close() {
      context.close()
    },
  }
}
