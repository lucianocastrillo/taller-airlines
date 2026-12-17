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

test.each([[1, '1 person was online'], [12, '12 people were online']])('the shared one welcomes everyone, with %i online', (online, text) => {
  const html = renderToStaticMarkup(<Welcome name="everyone" online={online} />)
  expect(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')).toBe(` Welcome aboard, everyone! ${text} Welcome to Taller `)
  expect(html).toContain('brand/taller-wordmark-full-color.svg"')
})

test('the takeoff of the stamps ends with the stamped pass, with only the name on it', () => {
  const html = renderToStaticMarkup(<StampedWelcome name="Martina López" />)
  expect(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')).toBe(
    ' Welcome to Taller, Martina López! Boarding pass Martina López Check-in Stamped Security Stamped Gate Stamped Cargo Stamped Galley Stamped ',
  )
  expect(html).toContain('brand/taller-wordmark-white-color.svg"')
})

test('a typed name is shown as text', () => {
  const html = renderToStaticMarkup(<StampedWelcome name="<img src=x>" />)
  expect(html).toContain('Welcome to Taller, &lt;img src=x&gt;!')
  expect(html).not.toContain('<img src=x>')
})

test.each([
  [107_999, 95_000, 'Boarded in 1:47 Best time 1:35'],
  [5000, 5000, 'Boarded in 0:05 Best time 0:05'],
  // Without storage.
  [600_000, undefined, 'Boarded in 10:00'],
])('a mission of %i ms with the best of %s says %s', (time, best, text) => {
  const html = renderToStaticMarkup(<StampedWelcome name="Martina López" time={time} best={best} />)
  expect(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')).toContain(`Galley Stamped ${text} `)
})
