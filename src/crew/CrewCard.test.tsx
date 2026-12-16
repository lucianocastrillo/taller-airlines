import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { getCurrentTalent, markTakeoffPlayed, resetDemo, setCurrentTalent, setStep, STEP_IDS } from '../data/talents.ts'
import { areas } from '../engine/areas.ts'
import type { AreaId } from '../engine/room.ts'
import { CrewCard } from './CrewCard.tsx'

// The text a person reads, with one space between pieces.
function read(area: AreaId) {
  return renderToStaticMarkup(<CrewCard area={area} onClose={() => {}} />)
    .replace(/<[^>]*>/g, ' ')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ')
}

beforeEach(resetDemo)
afterEach(() => {
  delete areas.cargo.crew.Extra
})

test.each(STEP_IDS)('the card of %s says who they are, what they do, how to reach them and the status of the step', (area) => {
  const { name, team, whatWeDo, howToReach } = areas[area].crew
  setStep(getCurrentTalent().id, area, 'blocked')
  expect(read(area).trim()).toBe(
    `${name} ${team} Your status Blocked What we do for you ${whatWeDo} How to reach us ${howToReach.join(' ')}`,
  )
})

test('the status is the one of the current talent', () => {
  expect(read('cargo')).toContain('Your status In progress')
  setCurrentTalent('kenji-altobar')
  expect(read('cargo')).toContain('Your status Blocked')
})

test('the cockpit, which is not a step, shows the flight state', () => {
  expect(read('cockpit')).toContain('Your flight Boarding')
  markTakeoffPlayed(getCurrentTalent().id)
  expect(read('cockpit')).toContain('Your flight Departed')
  expect(read('cockpit')).not.toContain('Your status')
})

test('an area can add its own content', () => {
  areas.cargo.crew.Extra = () => <p>Tracking {getCurrentTalent().laptop.trackingNumber}</p>
  expect(read('cargo')).toContain('Tracking NMB-204817')
  expect(read('galley')).not.toContain('Tracking')
})

test('every contact is invented', () => {
  for (const { crew } of Object.values(areas)) {
    for (const [, domain] of crew.howToReach.join(' ').matchAll(/@(\S+)/g)) expect(domain).toBe('example.com')
  }
})
