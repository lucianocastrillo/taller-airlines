import { useSyncExternalStore, type ComponentType } from 'react'
import { RoomArtScreen } from './art/sample/RoomArtScreen.tsx'
import { AvatarsScreen } from './avatar/AvatarsScreen.tsx'
import { EntryScreen } from './features/entry/EntryScreen.tsx'
import { GameScreen } from './features/game/GameScreen.tsx'
import { StaffScreen } from './features/staff/StaffScreen.tsx'
import { PiecesScreen } from './ui/PiecesScreen.tsx'

// Addresses live in the hash: GitHub Pages never sees it, so a reload cannot produce a 404.
const screens: Record<string, ComponentType> = {
  '#/entry': EntryScreen,
  '#/game': GameScreen,
  '#/staff': StaffScreen,
  '#/pieces': PiecesScreen,
  '#/avatars': AvatarsScreen,
  '#/room-art': RoomArtScreen,
}

export function screenFor(hash: string) {
  return screens[hash] ?? EntryScreen
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '')
  const Screen = screenFor(hash)
  return <Screen />
}
