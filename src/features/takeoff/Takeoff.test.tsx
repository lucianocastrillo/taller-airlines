import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { Takeoff, Welcome } from './Takeoff.tsx'
import { closeTakeoff, previewTakeoff } from './takeoff.ts'

test('the preview button is always there, and the takeoff can be skipped and muted from the start', () => {
  expect(renderToStaticMarkup(<Takeoff />)).toMatch(/^<button[^>]*>Preview takeoff<\/button>$/)
  previewTakeoff()
  const html = renderToStaticMarkup(<Takeoff />)
  expect(html).toContain('>Skip</button>')
  expect(html).toContain('>Mute</button>')
  closeTakeoff()
})

test('it ends with the welcome and the wordmark', () => {
  const html = renderToStaticMarkup(<Welcome name="Martina López" />)
  expect(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')).toBe(' Welcome aboard, Martina López! Welcome to Taller ')
  expect(html).toContain('brand/taller-wordmark-full-color.svg"')
})
