import { afterEach, expect, test, vi } from 'vitest'
import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { getCurrentTalent, setAvatar, setCurrentTalent } from '../data/talents.ts'
import { player } from './player.ts'

vi.mock('../avatar/avatarImage.ts', () => ({ drawAvatarImage: vi.fn() }))

afterEach(() => void vi.useRealTimers())

const drawn = (time: number) => {
  player.draw({} as CanvasRenderingContext2D, time)
  const [, look, facing, action, at] = vi.mocked(drawAvatarImage).mock.lastCall!
  return { look, facing, action, time: at }
}

test('it looks like the current talent, with the choices saved last', () => {
  expect(drawn(0).look).toEqual(getCurrentTalent().avatar)
  setAvatar(getCurrentTalent().id, { top: 'blazer' })
  expect(drawn(0).look.top).toBe('blazer')
  setCurrentTalent('lautaro-medina')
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

const walk = (x: number) => player.walkTo({ x: player.x + x, y: player.y })
const finishWalk = () => {
  while (player.destination) player.advance(100)
}

test.each(['wave', 'thumbs-up'] as const)('%s plays once and then it stands', (action) => {
  vi.useFakeTimers()
  player.emote(action)
  expect(drawn(5000)).toMatchObject({ action, time: 0 })
  vi.advanceTimersByTime(500)
  expect(drawn(5500)).toMatchObject({ action, time: 500 })
  vi.advanceTimersByTime(2000)
  expect(drawn(7500)).toMatchObject({ action: 'stand', time: 7500 })
})

// Reduced motion holds the time of the frame at 0.
test.each([['wave', 120], ['thumbs-up', 450]] as const)('with reduced motion %s is one still frame, and then it stands', (action, time) => {
  vi.useFakeTimers()
  player.emote(action)
  expect(drawn(0)).toMatchObject({ action, time })
  vi.advanceTimersByTime(500)
  expect(drawn(0)).toMatchObject({ action, time })
  vi.advanceTimersByTime(2000)
  expect(drawn(0)).toMatchObject({ action: 'stand', time: 0 })
})

test('a dance goes on until it walks', () => {
  vi.useFakeTimers()
  player.emote('dance')
  drawn(5000)
  vi.advanceTimersByTime(60_000)
  expect(drawn(65_000)).toMatchObject({ action: 'dance', time: 60_000 })
  walk(1)
  expect(drawn(65_000).action).toBe('walk')
  finishWalk()
  expect(drawn(65_000).action).toBe('stand')
})

test('an emote asked for during a walk plays on arrival', () => {
  walk(-1)
  player.emote('wave')
  expect(drawn(5000).action).toBe('walk')
  finishWalk()
  expect(drawn(5000)).toMatchObject({ action: 'wave', time: 0 })
})
