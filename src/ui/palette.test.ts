import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { cssColors, logoCoral, palette, ui } from './palette.ts'

const sources = globSync('src/**/*.{ts,tsx,css}').filter((file) => !/palette(\.test)?\.ts$/.test(file))
const css = sources.filter((file) => file.endsWith('.css')).map((file) => readFileSync(file, 'utf8'))

function luminance(color: string) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// What shows when a color with opacity in its last two digits is over a solid one.
function over(color: string, background: string) {
  const alpha = parseInt(color.slice(7) || 'ff', 16) / 255
  const channel = (hex: string, start: number) => parseInt(hex.slice(start, start + 2), 16)
  return `#${[1, 3, 5]
    .map((start) => Math.round(channel(color, start) * alpha + channel(background, start) * (1 - alpha)))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`
}

function contrast(color: string, background: string) {
  const [light, dark] = [luminance(over(color, background)), luminance(background)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

test('every ramp goes from light to dark, and stays lighter than the outline', () => {
  for (const [material, ramps] of Object.entries(palette)) {
    for (const [name, { highlight, base, shadow }] of Object.entries(ramps)) {
      const tones = [highlight, base, shadow, cssColors.outline].map(luminance)
      expect(tones, `${material} ${name}`).toEqual(tones.toSorted((a, b) => b - a))
    }
  }
})

test.each(sources)('%s takes its colors from the palette', (file) => {
  expect(readFileSync(file, 'utf8')).not.toMatch(/#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch|oklab)a?\(/i)
})

test('every variable used in CSS is a palette color or is set in CSS', () => {
  const known = new Set([...Object.keys(cssColors), ...css.flatMap((text) => [...text.matchAll(/--([\w-]+):/g)].map((match) => match[1]))])
  for (const text of css) {
    for (const [, name] of text.matchAll(/var\(--([\w-]+)\)/g)) expect(known).toContain(name)
  }
})

test('text meets 4.5 to 1 in every CSS rule that sets both its color and its background', () => {
  const pairs = css.flatMap((text) =>
    [...text.matchAll(/\{([^{}]*)\}/g)].flatMap(([, rule]) => {
      const background = rule.match(/\sbackground: var\(--([\w-]+)\)/)?.[1]
      const color = rule.match(/\scolor: var\(--([\w-]+)\)/)?.[1]
      return background && color ? [[color, background]] : []
    }),
  )
  expect(pairs.length).toBeGreaterThan(0)
  for (const [color, background] of pairs) {
    expect(contrast(cssColors[color], cssColors[background]), `${color} on ${background}`).toBeGreaterThanOrEqual(4.5)
  }
})

test('contrast counts the opacity of the text', () => {
  expect(contrast('#ffffff00', '#000000')).toBe(1)
  expect(contrast('#ffffff80', '#000000')).toBeLessThan(contrast('#ffffff', '#000000'))
})

test.each([
  ['on-ink', 'ink'],
  ['on-ink', 'ink-dark'],
  ['on-ink-muted', 'ink'],
  ['on-ink-muted', 'ink-dark'],
  ['on-ink', 'teal'],
  ['on-ink', 'teal-hover'],
  ['text', 'paper'],
  ['text', 'paper-alt'],
  ['muted-text', 'paper'],
  ['muted-text', 'paper-alt'],
  ['error', 'paper'],
] as const)('text in %s reads on %s', (color, background) => {
  expect(contrast(ui[color], ui[background])).toBeGreaterThanOrEqual(4.5)
})

test.each([
  ['teal', 'ink'],
  ['teal', 'paper'],
  ['muted', 'ink'],
  ['muted', 'paper'],
  ['muted', 'paper-alt'],
  ['error', 'paper'],
] as const)('a focus ring or the edge of a control in %s stands out from %s', (color, background) => {
  expect(contrast(ui[color], ui[background])).toBeGreaterThanOrEqual(3)
})

test('text and the edges of buttons stand out from a scene dimmed by the scrim, even over white', () => {
  const background = over(ui.scrim, '#ffffff')
  expect(contrast(ui['on-ink'], background)).toBeGreaterThanOrEqual(4.5)
  expect(contrast(ui['on-ink-muted'], background)).toBeGreaterThanOrEqual(3)
})

test('the coral of the logo is only in the drawing of the logo', () => {
  expect(logoCoral).toBe('#ff4040')
  const named = Object.entries(cssColors).filter(([, color]) => color.slice(0, 7).toLowerCase() === logoCoral)
  expect(named.map(([name]) => name)).toEqual(['logo-coral'])
  // The sample page shows every color of the palette.
  const users = sources.filter((file) => /logoCoral|logo-coral/.test(readFileSync(file, 'utf8')))
  expect(users.toSorted()).toEqual(['src/art/pictures/aircraft.ts', 'src/ui/PiecesScreen.tsx'])
})

test('no interface or page fill is a pattern', () => {
  for (const text of css) expect(text).not.toMatch(/repeating-|conic-gradient/)
})

test('the pixel font is only for the title of the game', () => {
  const users = sources.filter((file) => file.endsWith('.css') && /font(-family)?:[^;]*'Jersey 10'/.test(readFileSync(file, 'utf8').replace(/@font-face \{[^}]*\}/g, '')))
  expect(users).toEqual(['src/features/entry/EntryScreen.module.css'])
})
