import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { clearMessages, say } from './messages.ts'
import { SpeechBubbles } from './SpeechBubbles.tsx'

test('a message with HTML is shown as text', () => {
  say('<img src=x onerror=alert(1)> & {x}')
  const html = renderToStaticMarkup(<SpeechBubbles ref={null} />)
  clearMessages()
  expect(html).toContain('&lt;img src=x onerror=alert(1)&gt; &amp; {x}</p>')
  expect(html).not.toContain('<img')
})
