import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test } from 'vitest'
import { getTalents, resetDemo, setLaptop, setStep } from '../../data/talents.ts'
import { StaffScreen } from './StaffScreen.tsx'

beforeEach(resetDemo)

// The row of one talent, as HTML.
function row(name: string) {
  return renderToStaticMarkup(<StaffScreen />)
    .split('<tr>')
    .find((html) => html.includes(`<th scope="row">${name}</th>`))!
}

// The text of the chosen option of a dropdown.
function chosen(label: string, name: string) {
  const select = row(name).split(`aria-label="${label}, ${name}"`)[1].split('</select>')[0]
  return select.match(/selected="">([^<]*)/)![1]
}

const idOf = (name: string) => getTalents().find((t) => t.name === name)!.id

test('warns that this is demo data and asks for no real information', () => {
  expect(renderToStaticMarkup(<StaffScreen />)).toMatch(/demo data, saved only in this browser.*real people/)
})

test('each talent has a row with every field, labelled with their name', () => {
  for (const { name, role } of getTalents()) {
    const html = row(name)
    expect(html).toContain(role)
    expect(html).toContain(`Open the game as ${name}`)
    for (const label of ['Check-in', 'Security', 'Gate', 'Cargo', 'Galley', 'Laptop', 'Courier', 'Tracking number'])
      expect(html).toContain(`aria-label="${label}, ${name}"`)
  }
  expect(chosen('Security', 'Imani Driftwell')).toBe('Blocked')
  expect(row('Imani Driftwell')).toContain('Holding for clearance')
})

test('the cargo step and the laptop agree in the row', () => {
  const name = 'Nova Quillmere'
  setLaptop(idOf(name), { status: 'delivered' })
  expect(chosen('Cargo', name)).toBe('Done')
  setStep(idOf(name), 'cargo', 'in_progress')
  expect(chosen('Laptop', name)).toBe('In transit')
  setStep(idOf(name), 'cargo', 'done')
  expect(chosen('Laptop', name)).toBe('Delivered')
})

test('only a laptop in transit shows what is missing', () => {
  const name = 'Saskia Pemberfly'
  expect(row(name)).not.toContain('Missing')
  setLaptop(idOf(name), { status: 'in_transit' })
  expect(row(name)).toContain('Missing courier and tracking number')
  setLaptop(idOf(name), { courier: 'Nimbus Parcel' })
  expect(row(name)).toContain('Missing tracking number')
  setLaptop(idOf(name), { trackingNumber: 'NMB-1' })
  expect(row(name)).not.toContain('Missing')
})
