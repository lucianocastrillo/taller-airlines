import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { StampedWelcome, Takeoff, Welcome } from './Takeoff.tsx'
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

test('the takeoff of the stamps ends with the stamped pass, with only the name on it', () => {
  const html = renderToStaticMarkup(<StampedWelcome name="Martina López" />)
  expect(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')).toBe(
    ' Welcome to Taller, Martina López! Boarding pass Martina López Check-in Stamped Security Stamped Gate Stamped Cargo Stamped Galley Stamped ',
  )
  expect(html).toContain('brand/taller-wordmark-white-color.svg"')
})
