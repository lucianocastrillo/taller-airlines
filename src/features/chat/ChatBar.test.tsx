import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { ChatBar } from './ChatBar.tsx'

test('the message has a limit, the browser does not keep it and it says who sees it, and each emote and phrase has a button', () => {
  const html = renderToStaticMarkup(<ChatBar />)
  expect(html).toMatch(/<input[^>]* maxLength="120"[^>]* autoComplete="off"/i)
  expect(html).not.toContain('of 120')
  expect(html).toContain('<label>Message only you can see<')
  expect([...html.matchAll(/<button[^>]*>([^<]*)/g)].map(([, name]) => name)).toEqual([
    'Send',
    'Wave',
    'Dance',
    'Thumbs up',
    'Hi!',
    'Welcome to Taller!',
    'Just landed!',
    'It&#x27;s my first day!',
    'Where&#x27;s my laptop?',
    'Need a hand?',
    'Mate, anyone?',
    'See you on board!',
  ])
})
