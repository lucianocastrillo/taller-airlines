import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  getCurrentTalent,
  getTalents,
  markTakeoffPlayed,
  resetDemo,
  setCurrentTalent,
  setLaptop,
  setStep,
  startMission,
} from '../../data/talents.ts'
import { TopBar } from '../game/TopBar.tsx'
import { BoardingPass } from './BoardingPass.tsx'

// The text a person reads, with one space between pieces.
function read(screen: ReactNode) {
  return renderToStaticMarkup(screen)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
}

function choose(name: string) {
  setCurrentTalent(getTalents().find((t) => t.name === name)!.id)
}

beforeEach(() => {
  // West of UTC, where reading the start date as UTC would show the day before.
  vi.stubEnv('TZ', 'America/Argentina/Buenos_Aires')
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 30, 12))
  resetDemo()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

test('the pass shows who flies, when, and the five steps with their status', () => {
  choose('Lautaro Medina')
  const text = read(<BoardingPass />)

  expect(text).toContain('Taller Airlines')
  expect(text).toContain('Passenger Lautaro Medina Role Project Manager Destination Buenos Aires')
  expect(text).toContain('Your first day at Taller Jan 7, 2027')
  expect(text).toContain('2 of 5 steps done')
  expect(text).toContain('Check-in Done Security Done Gate In progress Cargo Blocked Galley Pending')
})

test('the time in Argentina is right in any time zone', () => {
  vi.stubEnv('TZ', 'Asia/Tokyo')
  vi.setSystemTime(new Date('2026-12-30T20:05:00Z'))
  expect(new Date().getHours()).toBe(5)
  expect(read(<BoardingPass />)).toContain('Time in Argentina 17:05 ART')
  vi.setSystemTime(new Date('2026-12-31T03:07:00Z'))
  expect(read(<BoardingPass />)).toContain('Time in Argentina 00:07 ART')
})

test('the pass has the arrow mark', () => {
  expect(renderToStaticMarkup(<BoardingPass />)).toContain('brand/taller-mark-color.svg"')
})

test('the flight state is in words, also in the compact version', () => {
  const expectFlight = (words: string) => {
    expect(read(<BoardingPass />)).toContain(`Flight ${words} Steps`)
    expect(read(<TopBar />)).toContain(words)
  }

  choose('Martina López')
  expectFlight('Boarding')
  choose('Facundo Díaz')
  expectFlight('Ready for takeoff')
  choose('Camila Sosa')
  expectFlight('Holding for clearance')
  choose('Tomás Herrera')
  expectFlight('Ready for takeoff')
  markTakeoffPlayed(getCurrentTalent().id)
  expectFlight('Departed')
})

test('a changed step and a delivered laptop move the count', () => {
  const { id } = getCurrentTalent()
  expect(read(<BoardingPass />)).toContain('1 of 5 steps done')

  setStep(id, 'security', 'done')
  expect(read(<BoardingPass />)).toContain('2 of 5 steps done')

  setLaptop(id, { status: 'delivered' })
  expect(read(<BoardingPass />)).toContain('3 of 5 steps done')
  expect(read(<BoardingPass />)).toContain('Cargo Done')
})

test('the pass shows the five stamp places, and the compact version how many are stamped', () => {
  const { id } = getCurrentTalent()
  startMission(id)
  setStep(id, 'security', 'done')
  setStep(id, 'galley', 'done')
  expect(read(<BoardingPass />)).toContain('2 of 5 stamps Check-in Empty Security Stamped Gate Empty Cargo Empty Galley Stamped')
  expect(read(<TopBar />)).toContain('2 of 5 stamps')
})
