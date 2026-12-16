import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { cssColors, palette } from './palette.ts'

const sources = globSync('src/**/*.{ts,tsx,css}').filter((file) => !/palette(\.test)?\.ts$/.test(file))
const css = sources.filter((file) => file.endsWith('.css')).map((file) => readFileSync(file, 'utf8'))

function luminance(color: string) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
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
