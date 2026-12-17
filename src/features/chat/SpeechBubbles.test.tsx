import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import type { Person } from '../../live/people.ts'
import { clearMessages, say } from './messages.ts'
import { SpeechBubbles } from './SpeechBubbles.tsx'

const getPeople = vi.hoisted(() => vi.fn((): Person[] => []))
vi.mock('../../live/people.ts', () => ({ getPeople, subscribe: () => () => {} }))

test('a message with HTML is shown as text', () => {
  say('<img src=x onerror=alert(1)> & {x}')
  const html = renderToStaticMarkup(<SpeechBubbles ref={null} />)
  clearMessages()
  expect(html).toContain('&lt;img src=x onerror=alert(1)&gt; &amp; {x}</p>')
  expect(html).not.toContain('<img')
})

test('what someone in the room says is read with their name, and what was said in another area is not shown', () => {
  getPeople.mockReturnValue([{ id: 'one', name: 'Martina', visitor: { area: 'galley' } } as Person])
  say('Hi!', { id: 'one', area: 'galley' })
  say('Need a hand?', { id: 'two', area: 'galley' })
  const html = renderToStaticMarkup(<SpeechBubbles ref={null} />)
  say('Just landed!', { id: 'one', area: 'gate' })
  const moved = renderToStaticMarkup(<SpeechBubbles ref={null} />)
  clearMessages()
  expect(html).toMatch(/<div role="log"[^>]*><p>Martina: Hi!<\/p><\/div>/)
  expect(html).not.toContain('Need a hand?')
  expect(moved).not.toContain('<p')
})
