import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { ChatBar } from './ChatBar.tsx'

test('the message has a limit and the browser does not keep it, and each emote has a button', () => {
  const html = renderToStaticMarkup(<ChatBar />)
  expect(html).toMatch(/<input[^>]* maxLength="120"[^>]* autoComplete="off"/i)
  expect(html).not.toContain('of 120')
  expect([...html.matchAll(/<button[^>]*>([^<]*)/g)].map(([, name]) => name)).toEqual(['Send', 'Wave', 'Dance', 'Thumbs up'])
})
