import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'
import { getCurrentTalent, resetDemo, setStep, startMission, STEP_IDS, type AreaId } from '../../data/talents.ts'
import * as travel from '../../engine/travel.ts'
import * as live from '../../live/live.ts'
import { AirportMap } from './AirportMap.tsx'
import { Guide } from './Guide.tsx'

afterEach(() => {
  resetDemo()
  vi.restoreAllMocks()
})

const readHint = () => renderToStaticMarkup(<Guide />).match(/<p role="status"[^>]*>(.*?)<\/p>/)![1]

const readMap = () =>
  [...renderToStaticMarkup(<AirportMap onClose={() => {}} />).matchAll(/<li><button([^>]*)>(.*?)<\/button>/g)].map(([, attributes, content]) => ({
    current: attributes.includes('aria-current="location"'),
    text: content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
  }))

test('the hint leads to the first area without a stamp, and then to the cockpit', () => {
  const area = vi.spyOn(travel, 'getArea').mockReturnValue('cockpit')
  const { id } = getCurrentTalent()
  startMission(id)
  for (const [i, name] of ['Check-in', 'Security', 'Gate', 'Cargo', 'Galley'].entries()) {
    area.mockReturnValue('cockpit')
    expect(readHint()).toBe(`Next: ${name}. Walk through the glowing door.`)
    area.mockReturnValue(STEP_IDS[i])
    expect(readHint()).toMatch(/^Talk to .+ and win their game\.$/)
    setStep(id, STEP_IDS[i], 'done')
  }
  expect(readHint()).toBe('Next: Cockpit. Walk through the glowing door and take off.')
  area.mockReturnValue('cockpit')
  expect(readHint()).toBe('Ready for takeoff! Talk to Captain Fede Luna and take off.')
})

test('the map starts closed', () => {
  const html = renderToStaticMarkup(<Guide />)
  expect(html).toContain('aria-label="Airport map"')
  expect(html).not.toContain('<dialog')
})

test('the map has the six areas in journey order and marks the current one', () => {
  startMission(getCurrentTalent().id)
  const buttons = readMap()
  expect(buttons.map(({ text }) => text)).toEqual([
    'You are here Check-in counter Not stamped',
    'Security checkpoint Not stamped',
    'Boarding gate Not stamped',
    'Cargo hold Not stamped',
    'Galley Not stamped',
    'Cockpit Takeoff locked',
  ])
  expect(buttons.map(({ current }) => current)).toEqual([true, false, false, false, false, false])
})

test('it says which areas are stamped, and when takeoff is ready', () => {
  const { id } = getCurrentTalent()
  startMission(id)
  setStep(id, 'gate', 'done')
  expect(readMap().filter(({ text }) => text.endsWith(' Stamped')).map(({ text }) => text)).toEqual(['Boarding gate Stamped'])
  for (const area of STEP_IDS) setStep(id, area, 'done')
  expect(readMap().at(-1)!.text).toBe('Cockpit Takeoff ready')
})

test('the people online and in each area show only while there is a connection', () => {
  const online = vi.spyOn(live, 'getOnline')
  const { id: talent, avatar } = getCurrentTalent()
  const at = (area: AreaId, i: number) => ({ id: String(i), talent, avatar, area, tile: { x: 0, y: 0 }, facing: 'SW' as const, walks: 0 })

  online.mockReturnValue(null)
  expect(renderToStaticMarkup(<Guide />)).not.toContain('online')
  expect(readMap().some(({ text }) => text.includes('online'))).toBe(false)

  online.mockReturnValue((['galley', 'cockpit', 'galley'] as const).map(at))
  expect(renderToStaticMarkup(<Guide />)).toContain('>3 online<')
  expect(readMap().filter(({ text }) => text.includes('online')).map(({ text }) => text)).toEqual([
    'Galley Not stamped 2 online',
    'Cockpit Takeoff locked 1 online',
  ])
})
