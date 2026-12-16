import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { SidePanel } from './SidePanel.tsx'

test('the Navigator lists the six areas in journey order and marks the current one', () => {
  const buttons = [...renderToStaticMarkup(<SidePanel />).matchAll(/<li><button([^>]*)>([^<]*)/g)]
  expect(buttons.map(([, , name]) => name)).toEqual([
    'Check-in counter', 'Security checkpoint', 'Boarding gate', 'Cargo hold', 'Galley', 'Cockpit',
  ])
  expect(buttons.map(([, attributes]) => attributes.includes('aria-current="location"'))).toEqual([true, false, false, false, false, false])
})
