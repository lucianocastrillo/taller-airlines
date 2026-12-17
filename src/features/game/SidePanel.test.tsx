import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { getCurrentTalent, resetDemo, setStep, startMission, STEP_IDS } from '../../data/talents.ts'
import { SidePanel } from './SidePanel.tsx'

const readButtons = () =>
  [...renderToStaticMarkup(<SidePanel />).matchAll(/<li><button([^>]*)>(.*?)<\/button>/g)].map(([, attributes, content]) => ({
    attributes,
    text: content.replace(/<[^>]*>/g, ''),
  }))

test('the Navigator lists the six areas in journey order and marks the current one', () => {
  startMission(getCurrentTalent().id)
  const buttons = readButtons()
  expect(buttons.map(({ text }) => text)).toEqual([
    'Check-in counter Not stamped',
    'Security checkpoint Not stamped',
    'Boarding gate Not stamped',
    'Cargo hold Not stamped',
    'Galley Not stamped',
    'Cockpit Takeoff locked',
  ])
  expect(buttons.map(({ attributes }) => attributes.includes('aria-current="location"'))).toEqual([true, false, false, false, false, false])
})

test('it says which areas are stamped, and when takeoff is ready', () => {
  const { id } = getCurrentTalent()
  startMission(id)
  setStep(id, 'gate', 'done')
  expect(readButtons().filter(({ text }) => text.endsWith(' Stamped')).map(({ text }) => text)).toEqual(['Boarding gate Stamped'])
  for (const area of STEP_IDS) setStep(id, area, 'done')
  expect(readButtons().at(-1)!.text).toBe('Cockpit Takeoff ready')
  resetDemo()
})
