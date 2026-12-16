import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test } from 'vitest'
import { getCurrentTalent, markTakeoffPlayed, resetDemo, setCurrentTalent, setStep } from '../data/talents.ts'
import { areas } from '../engine/areas.ts'
import type { AreaId } from '../engine/room.ts'
import { CrewCard } from './CrewCard.tsx'

// The text a person reads, with one space between pieces.
function read(area: AreaId) {
  return renderToStaticMarkup(<CrewCard area={area} onClose={() => {}} />)
    .replace(/<[^>]*>/g, ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replace(/\s+/g, ' ')
}

const REACH = "Ask your Onboarding Specialist or find the team in Taller's Slack."

beforeEach(() => {
  resetDemo()
  delete areas.cargo.crew.Extra
})

test.each([
  ['check-in', 'Sofi Giménez', 'Onboarding', 'Onboarding'],
  ['security', 'Nico Ferreyra', 'Compliance & Screening', 'Compliance & Screening'],
  ['gate', 'Maxi Rossi', 'Onboarding (welcome call)', 'Onboarding'],
  ['cargo', 'Lu Benítez', 'Asset Management', 'Asset Management'],
  ['galley', 'Juli Paz', 'Talent Care', 'Talent Care'],
] as const)('the card of %s says who they are, what they do, how to reach them and, only when blocked, who is on it', (area, name, team, onIt) => {
  const rest = `What we do for you ${areas[area].crew.whatWeDo} How to reach us ${REACH}`
  for (const [status, text] of [['pending', 'Pending'], ['in_progress', 'In progress'], ['done', 'Done']] as const) {
    setStep(getCurrentTalent().id, area, status)
    expect(read(area).trim()).toBe(`${name} ${team} Your status ${text} ${rest}`)
  }
  setStep(getCurrentTalent().id, area, 'blocked')
  expect(read(area).trim()).toBe(
    `${name} ${team} Your status Blocked The ${onIt} team is on it. See "How to reach us" on this card. ${rest}`,
  )
})

test('the captain is reached in the same way', () => {
  expect(read('cockpit')).toContain('Captain Fede Luna Flight crew')
  expect(read('cockpit')).toContain(`How to reach us ${REACH}`)
})

test('the status is the one of the current talent', () => {
  expect(read('cargo')).toContain('Your status In progress')
  setCurrentTalent('lautaro-medina')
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
