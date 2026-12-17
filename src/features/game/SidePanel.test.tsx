import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { getCurrentTalent, type AreaId } from '../../data/talents.ts'
import * as live from '../../live/live.ts'
import { SidePanel } from './SidePanel.tsx'
import { TopBar } from './TopBar.tsx'

test('the Navigator lists the six areas in journey order and marks the current one', () => {
  const buttons = [...renderToStaticMarkup(<SidePanel />).matchAll(/<li><button([^>]*)>([^<]*)/g)]
  expect(buttons.map(([, , name]) => name)).toEqual([
    'Check-in counter', 'Security checkpoint', 'Boarding gate', 'Cargo hold', 'Galley', 'Cockpit',
  ])
  expect(buttons.map(([, attributes]) => attributes.includes('aria-current="location"'))).toEqual([true, false, false, false, false, false])
})

test('the people online and in each area show only while there is a connection', () => {
  const online = vi.spyOn(live, 'getOnline')
  const { id: talent, avatar } = getCurrentTalent()
  const at = (area: AreaId, i: number) => ({ id: String(i), talent, avatar, area, tile: { x: 0, y: 0 } })

  online.mockReturnValue(null)
  expect(renderToStaticMarkup(<TopBar />)).not.toContain('online')
  expect(renderToStaticMarkup(<SidePanel />)).not.toContain(' here')

  online.mockReturnValue((['galley', 'cockpit', 'galley'] as const).map(at))
  expect(renderToStaticMarkup(<TopBar />)).toContain('>3 online<')
  const labels = [...renderToStaticMarkup(<SidePanel />).matchAll(/aria-label="([^"]*)"/g)].map(([, label]) => label)
  expect(labels).toEqual(['Galley, 2 here', 'Cockpit, 1 here'])
  online.mockRestore()
})
