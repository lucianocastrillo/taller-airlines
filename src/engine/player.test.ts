import { expect, test, vi } from 'vitest'
import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { getCurrentTalent, setAvatar, setCurrentTalent } from '../data/talents.ts'
import { player } from './player.ts'

vi.mock('../avatar/avatarImage.ts', () => ({ drawAvatarImage: vi.fn() }))

const drawn = (time: number) => {
  player.draw({} as CanvasRenderingContext2D, time)
  const [, look, facing, action, at] = vi.mocked(drawAvatarImage).mock.lastCall!
  return { look, facing, action, time: at }
}

test('it looks like the current talent, with the choices saved last', () => {
  expect(drawn(0).look).toEqual(getCurrentTalent().avatar)
  setAvatar(getCurrentTalent().id, { top: 'blazer' })
  expect(drawn(0).look.top).toBe('blazer')
  setCurrentTalent('kenji-altobar')
  expect(drawn(0).look).toMatchObject({ hairStyle: 'bald' })
})

test('it walks while it moves and stands when it stops', () => {
  expect(drawn(5000)).toMatchObject({ action: 'stand', time: 5000 })
  const { x, y } = player
  player.walkTo({ x: x - 1, y })
  player.advance(130)
  expect(drawn(5000)).toMatchObject({ action: 'walk', time: 130, facing: 'NW' })
  while (player.destination) player.advance(100)
  expect(drawn(6000)).toMatchObject({ action: 'stand', time: 6000, facing: 'NW' })
})
