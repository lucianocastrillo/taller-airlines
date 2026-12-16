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
  choose('Kenji Altobar')
  const text = read(<BoardingPass />)

  expect(text).toContain('Taller Airlines')
  expect(text).toContain('Passenger Kenji Altobar Role Project Manager Start date Jan 7, 2027')
  expect(text).toContain('2 of 5 steps done')
  expect(text).toContain('Check-in Done Security Done Gate In progress Cargo Blocked Galley Pending')
})

test('the flight state is in words, also in the compact version', () => {
  const expectFlight = (words: string) => {
    expect(read(<BoardingPass />)).toContain(`Flight ${words} Steps`)
    expect(read(<TopBar />)).toContain(words)
  }

  choose('Nova Quillmere')
  expectFlight('Boarding')
  choose('Teo Marrowind')
  expectFlight('Ready for takeoff')
  choose('Imani Driftwell')
  expectFlight('Holding for clearance')
  choose('Bruno Skylarken')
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
