import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { getCurrentTalent, resetDemo, setStep, startMission, STEP_IDS, type AreaId } from '../../data/talents.ts'
import * as live from '../../live/live.ts'
import { SidePanel } from './SidePanel.tsx'
import { TopBar } from './TopBar.tsx'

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

test('the people online and in each area show only while there is a connection', () => {
  const online = vi.spyOn(live, 'getOnline')
  const { id: talent, avatar } = getCurrentTalent()
  const at = (area: AreaId, i: number) => ({ id: String(i), talent, avatar, area, tile: { x: 0, y: 0 }, facing: 'SW' as const, walks: 0 })

  online.mockReturnValue(null)
  expect(renderToStaticMarkup(<TopBar />)).not.toContain('online')
  expect(renderToStaticMarkup(<SidePanel />)).not.toContain(' here')

  online.mockReturnValue((['galley', 'cockpit', 'galley'] as const).map(at))
  expect(renderToStaticMarkup(<TopBar />)).toContain('>3 online<')
  const labels = [...renderToStaticMarkup(<SidePanel />).matchAll(/aria-label="([^"]*)"/g)].map(([, label]) => label)
  expect(labels).toEqual(['Galley, Not stamped, 2 here', 'Cockpit, Takeoff locked, 1 here'])
  online.mockRestore()
})
