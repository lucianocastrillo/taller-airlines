import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createSound, loadMuted, saveMuted } from './sound.ts'

const param = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} })
let state: 'suspended' | 'running'
let started: number
let gains: { gain: { value: number } }[]

class FakeAudioContext {
  currentTime = 0
  sampleRate = 100
  get state() {
    return state
  }
  node() {
    return { gain: param(), frequency: param(), connect: (to: unknown) => to, start: () => started++, stop() {} }
  }
  createOscillator = this.node
  createBiquadFilter = this.node
  createBufferSource = this.node
  createGain() {
    const node = this.node()
    gains.push(node)
    return node
  }
  createBuffer(_channels: number, length: number) {
    return { getChannelData: () => new Float32Array(length) }
  }
  resume() {
    return Promise.reject(new Error('blocked'))
  }
  close() {}
}

beforeEach(() => {
  started = 0
  gains = []
  vi.stubGlobal('AudioContext', FakeAudioContext)
})
afterEach(() => vi.unstubAllGlobals())

test('while the browser blocks sound nothing starts and nothing fails', async () => {
  state = 'suspended'
  const { play, unblock } = createSound()
  unblock()
  for (const name of ['ding', 'engine', 'stamp', 'fanfare'] as const) play(name)
  expect(started).toBe(0)
  // A rejection that nobody handles would fail the run.
  await new Promise((resolve) => setTimeout(resolve))
  state = 'running'
  for (const name of ['ding', 'engine', 'stamp', 'fanfare'] as const) play(name)
  expect(started).toBe(9)
})

test('mute silences everything, also what already started', () => {
  const { setMuted } = createSound()
  setMuted(true)
  expect(gains[0].gain.value).toBe(0)
  setMuted(false)
  expect(gains[0].gain.value).toBe(1)
})

test('mute is remembered, and works without storage', () => {
  const saved = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) })
  expect(loadMuted()).toBe(false)
  saveMuted(true)
  expect(loadMuted()).toBe(true)
  saveMuted(false)
  expect(loadMuted()).toBe(false)
  vi.stubGlobal('localStorage', undefined)
  saveMuted(true)
  expect(loadMuted()).toBe(false)
})
