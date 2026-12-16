import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { clearMessages, getMessages, say } from './messages.ts'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  clearMessages()
  vi.useRealTimers()
})

const texts = () => getMessages().map(({ text }) => text)

test('messages are kept in order, as typed, and an empty one or one with only spaces shows nothing', () => {
  for (const text of ['first', '', '   ', '<b>second</b> && {x}']) say(text)
  expect(texts()).toEqual(['first', '<b>second</b> && {x}'])
})

test('each message goes after a few seconds, a longer one later', () => {
  say('a'.repeat(120))
  say('hi')
  vi.advanceTimersByTime(3000)
  expect(texts()).toHaveLength(2)
  vi.advanceTimersByTime(1000)
  expect(texts()).toEqual(['a'.repeat(120)])
  vi.advanceTimersByTime(7000)
  expect(texts()).toEqual([])
})
