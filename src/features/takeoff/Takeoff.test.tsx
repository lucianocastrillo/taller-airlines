import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { Takeoff } from './Takeoff.tsx'
import { closeTakeoff, previewTakeoff } from './takeoff.ts'

test('the preview button is always there, and the takeoff can be skipped and muted from the start', () => {
  expect(renderToStaticMarkup(<Takeoff />)).toMatch(/^<button[^>]*>Preview takeoff<\/button>$/)
  previewTakeoff()
  const html = renderToStaticMarkup(<Takeoff />)
  expect(html).toContain('>Skip</button>')
  expect(html).toContain('>Mute</button>')
  closeTakeoff()
})
