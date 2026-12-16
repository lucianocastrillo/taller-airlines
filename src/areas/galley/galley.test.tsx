import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test } from 'vitest'
import { CrewCard } from '../../crew/CrewCard.tsx'
import { getCurrentTalent, resetDemo, setCurrentTalent, setStep } from '../../data/talents.ts'
import { galleyCounter } from '../../art/galleyCounter.ts'
import { characterBox, depthOrder, furnitureBox } from '../../engine/iso.ts'
import { findRoute, sameTile, steps } from '../../engine/route.ts'
import { galley } from '../../rooms/galley.ts'

beforeEach(resetDemo)

test('every free tile and the crew member are reached from the entry', () => {
  const reach = (x: number, y: number) => findRoute(galley, galley.entry, (tile) => sameTile(tile, { x, y }))
  galley.floor.tiles.forEach((row, y) =>
    [...row].forEach((tile, x) => {
      if (tile === '.' && !sameTile(galley.crew, { x, y })) expect(reach(x, y), `${x}, ${y}`).not.toBeNull()
    }),
  )
  const { crew } = galley
  expect(Object.values(steps).some((step) => reach(crew.x + step.x, crew.y + step.y))).toBe(true)
})

test('the avatar is behind the counter with the mate on its far side, and in front of it on its near side', () => {
  const counter = galley.furniture.find(({ sprite }) => sprite === galleyCounter)!
  const piece = { box: furnitureBox(counter) }
  for (const x of [3, 4, 5]) {
    for (const [y, behind] of [[2, true], [4, false]] as const) {
      const avatar = { box: characterBox({ x, y }) }
      expect(depthOrder([piece, avatar]).indexOf(avatar) === 0, `${x}, ${y}`).toBe(behind)
    }
  }
})

function card() {
  return renderToStaticMarkup(<CrewCard area="galley" onClose={() => {}} />)
}

test('the card says which team is on each blocked step and how to reach it', () => {
  expect(card()).toContain('Welcome on board')
  expect(card()).not.toContain('is blocked')
  setCurrentTalent('lautaro-medina')
  expect(card()).toContain('Cargo is blocked')
  expect(card()).toContain('The Asset Management team is on it')
  setStep(getCurrentTalent().id, 'cargo', 'in_progress')
  expect(card()).not.toContain('is blocked')
})
