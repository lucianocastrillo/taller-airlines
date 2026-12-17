import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { cockpitCountdown } from '../../art/cockpitCountdown.ts'
import { cockpitPanel } from '../../art/cockpitPanel.ts'
import { cockpitThrottles } from '../../art/cockpitThrottles.ts'
import { CrewCard } from '../../crew/CrewCard.tsx'
import { getCurrentTalent, getTalents, markTakeoffPlayed, resetDemo, setCurrentTalent, setStep } from '../../data/talents.ts'
import { toPixels, viewOf } from '../../engine/iso.ts'
import { findRoute, sameTile, steps } from '../../engine/route.ts'
import type { Sprite } from '../../engine/sprite.ts'
import { cockpit } from '../../rooms/cockpit.ts'
import { cssColors, palette } from '../../ui/palette.ts'
import { cockpitCrew } from './crew.ts'
import { readFlight } from './flight.ts'
import { FlightStatus } from './FlightStatus.tsx'

beforeEach(() => {
  // West of UTC, where reading the start date as UTC would end the countdown the day before.
  vi.stubEnv('TZ', 'America/Argentina/Buenos_Aires')
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 30, 12))
  resetDemo()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

function choose(name: string) {
  setCurrentTalent(getTalents().find((t) => t.name === name)!.id)
}

const html = () => renderToStaticMarkup(<FlightStatus />)
const read = () => html().replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')

test('the countdown is in days, and in hours and minutes on the last day', () => {
  const talent = { ...getCurrentTalent(), startDate: '2027-01-04' }
  const at = (...time: [number, number, number, number, number?, number?]) => {
    vi.setSystemTime(new Date(...time))
    return readFlight(talent).countdown
  }
  expect(at(2026, 11, 30, 12)).toBe('5 days')
  expect(at(2027, 0, 2, 23, 59)).toBe('2 days')
  expect(at(2027, 0, 3, 0)).toBe('24 h 0 min')
  expect(at(2027, 0, 3, 14, 30)).toBe('9 h 30 min')
  // It reaches zero only when the date does, and then it is gone.
  expect(at(2027, 0, 3, 23, 59, 59)).toBe('0 h 1 min')
  expect(at(2027, 0, 4, 0)).toBeNull()
  expect(at(2027, 0, 9, 12)).toBeNull()
})

test('a clock change on the way does not move the days', () => {
  vi.stubEnv('TZ', 'America/New_York')
  const talent = { ...getCurrentTalent(), startDate: '2027-03-15' }
  vi.setSystemTime(new Date(2027, 2, 13, 12))
  expect(readFlight(talent).countdown).toBe('2 days')
  // The day before has 23 hours.
  vi.setSystemTime(new Date(2027, 2, 14, 0))
  expect(readFlight(talent).countdown).toBe('23 h 0 min')
})

test('the card shows the countdown with the state while the date is ahead', () => {
  choose('Martina López')
  expect(read()).toContain('5 days Boarding')
  choose('Facundo Díaz')
  expect(read()).toContain('3 days Ready for takeoff')
  expect(html()).not.toContain('<li>')
})

test('the card lists each missing step with its status and the way to its area', () => {
  choose('Camila Sosa')
  const { id } = getCurrentTalent()
  for (const step of ['check-in', 'security', 'gate'] as const) setStep(id, step, 'done')
  setStep(id, 'cargo', 'blocked')
  setStep(id, 'galley', 'pending')
  expect(read()).toContain('Holding for clearance')
  expect(read()).toMatch(/Cargo Blocked Go there Galley Pending Go there $/)
  expect(html()).toContain('aria-label="Go to Cargo hold"')
  expect(html()).toContain('aria-label="Go to Galley"')

  setStep(id, 'cargo', 'done')
  setStep(id, 'galley', 'done')
  expect(read()).toMatch(/first day Ready for takeoff $/)
})

test('once the takeoff has played the card says Departed and Welcome aboard', () => {
  choose('Tomás Herrera')
  expect(read()).toMatch(/first day Ready for takeoff $/)
  markTakeoffPlayed(getCurrentTalent().id)
  expect(read()).toMatch(/first day Departed Welcome aboard $/)
})

test('the card of the captain explains the takeoff and has the countdown', () => {
  const card = renderToStaticMarkup(<CrewCard area="cockpit" onClose={() => {}} />)
  expect(card).toContain(cockpitCrew.name)
  expect(card).toContain('With all 5 stamps you can take off right away.')
  expect(card).toContain('5 days')
})

// Draws a piece and returns, for each color, where it starts and ends from left to right and how many pixels it has.
function drawn(sprite: Sprite, frame = 0) {
  const palettes = new Set(Object.values(cssColors))
  const spans = new Map<string, [number, number, number]>()
  const context = {
    fillStyle: '',
    fillRect(x: number, y: number, width: number, height: number) {
      expect(palettes).toContain(this.fillStyle)
      expect([x, y, width, height].every(Number.isInteger)).toBe(true)
      const [from, to, area] = spans.get(this.fillStyle) ?? [Infinity, -Infinity, 0]
      spans.set(this.fillStyle, [Math.min(from, x), Math.max(to, x + width), area + width * height])
    },
  }
  sprite.draw(context as unknown as CanvasRenderingContext2D, frame)
  return spans
}

const { green, amber, red } = palette.signal
const { cream } = palette.clothes
const countdown = palette.glass.clear.base

test.each([
  { name: 'Martina López', time: new Date(2026, 11, 30, 12), colors: [countdown, cream.highlight] },
  { name: 'Facundo Díaz', time: new Date(2026, 11, 30, 12), colors: [countdown, green.base] },
  { name: 'Facundo Díaz', time: new Date(2027, 0, 1, 0, 10), colors: [countdown, green.base] },
  { name: 'Camila Sosa', time: new Date(2026, 11, 30, 12), colors: [amber.base] },
  { name: 'Tomás Herrera', time: new Date(2026, 11, 30, 12), colors: [green.base] },
  { name: 'Tomás Herrera', time: new Date(2026, 11, 30, 12), colors: [green.base], played: true },
])('the instrument of $name fits its texts, in palette colors, at $time', ({ name, time, colors, played }) => {
  choose(name)
  if (played) markTakeoffPlayed(getCurrentTalent().id)
  vi.setSystemTime(time)
  const spans = drawn(cockpitCountdown)
  const [left, right] = spans.get(palette.upholstery.slate.shadow)!
  for (const color of [countdown, cream.highlight, green.base, amber.base]) expect(spans.has(color), color).toBe(colors.includes(color))
  for (const color of colors) {
    expect(spans.get(color)![0]).toBeGreaterThan(left)
    expect(spans.get(color)![1]).toBeLessThan(right)
  }
})

test('the instrument is painted again only when what it says changes, also by itself at midnight', () => {
  choose('Martina López')
  vi.setSystemTime(new Date(2027, 0, 3, 23, 59, 10))
  const last = cockpitCountdown.draw
  vi.setSystemTime(new Date(2027, 0, 3, 23, 59, 50))
  expect(cockpitCountdown.draw).toBe(last)
  expect(read()).toContain('0 h 1 min Boarding')

  vi.setSystemTime(new Date(2027, 0, 4, 0))
  expect(cockpitCountdown.draw).not.toBe(last)
  expect(drawn(cockpitCountdown).has(amber.base)).toBe(true)
  expect(read()).toContain('first day Holding for clearance')
})

test.each([cockpitPanel, cockpitThrottles])('the lights blink, and all are on in the still frame of reduced motion', (sprite) => {
  const unlit = Array.from({ length: sprite.animation!.frames }, (_, frame) => drawn(sprite, frame).get(red.shadow)?.[2] ?? 0)
  expect(Math.min(...unlit)).toBe(unlit[0])
  expect(Math.max(...unlit)).toBeGreaterThan(unlit[0])
})

test('on a screen 360 px wide, the entry shows the talent and the captain whole', () => {
  const { entry, crew } = cockpit
  const view = viewOf(cockpit, entry, 180, 200, 2)
  for (const tile of [entry, crew]) {
    const { x, y } = toPixels(tile)
    expect(view.x + x - 16).toBeGreaterThanOrEqual(0)
    expect(view.x + x + 16).toBeLessThanOrEqual(180)
    // With the hat.
    expect(view.y + y - 38).toBeGreaterThanOrEqual(0)
    expect(view.y + y + 16).toBeLessThanOrEqual(200)
  }
})

test('every free tile, the door and a tile beside the captain are reached from the entry', () => {
  const reach = (x: number, y: number) => findRoute(cockpit, cockpit.entry, (tile) => sameTile(tile, { x, y }))
  cockpit.floor.tiles.forEach((row, y) =>
    [...row].forEach((tile, x) => {
      if (tile === '.' && !sameTile(cockpit.crew, { x, y })) expect(reach(x, y), `${x}, ${y}`).not.toBeNull()
    }),
  )
  const { crew } = cockpit
  expect(Object.values(steps).some((step) => reach(crew.x + step.x, crew.y + step.y))).toBe(true)
  for (const door of cockpit.doors) expect(reach(door.x, door.y)).not.toBeNull()
})
