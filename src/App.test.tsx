import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App, screenFor } from './App.tsx'
import { RoomArtScreen } from './art/sample/RoomArtScreen.tsx'
import { AvatarsScreen } from './avatar/AvatarsScreen.tsx'
import { EntryScreen } from './features/entry/EntryScreen.tsx'
import { GameScreen } from './features/game/GameScreen.tsx'
import { StaffScreen } from './features/staff/StaffScreen.tsx'
import { PiecesScreen } from './ui/PiecesScreen.tsx'

test('the first page shows the name of the game', () => {
  expect(renderToStaticMarkup(<App />)).toContain('Taller Airlines: Your Onboarding Flight')
})

test('each address opens its screen, and any other opens the entry', () => {
  expect(screenFor('#/entry')).toBe(EntryScreen)
  expect(screenFor('#/game')).toBe(GameScreen)
  expect(screenFor('#/staff')).toBe(StaffScreen)
  expect(screenFor('#/pieces')).toBe(PiecesScreen)
  expect(screenFor('#/avatars')).toBe(AvatarsScreen)
  expect(screenFor('#/room-art')).toBe(RoomArtScreen)
  expect(screenFor('')).toBe(EntryScreen)
  expect(screenFor('#/nowhere')).toBe(EntryScreen)
})
