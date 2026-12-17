import { expect, test } from 'vitest'
import { AREA_IDS, getCurrentTalent, TALENT_IDS } from '../data/talents.ts'
import { areas } from '../engine/areas.ts'
import { channelFor } from './config.ts'
import { checkMessage, checkVisitor, EMOTES, PHRASE_IDS } from './contract.ts'

const id = '0123456789abcdef'.repeat(2)
const { avatar } = getCurrentTalent()
const { crew, entry, doors, floor } = areas.galley.room
const visitor = { talent: TALENT_IDS[0], avatar, area: 'galley', tile: { x: entry.x, y: entry.y }, facing: 'SW', walks: 0 }
const blocked = floor.tiles.flatMap((row, y) => [...row].map((tile, x) => ({ tile, x, y }))).find(({ tile }) => tile !== '.')!

test('a visitor in the expected form is accepted in every area', () => {
  for (const area of AREA_IDS) {
    const { x, y } = areas[area].room.entry
    expect(checkVisitor(id, { ...visitor, area, tile: { x, y } })).toEqual({ id, ...visitor, area, tile: { x, y } })
  }
  expect(checkVisitor(id, { ...visitor, tile: doors[0] })?.tile).toEqual({ x: doors[0].x, y: doors[0].y })
})

test.each<[string, unknown, unknown?]>([
  ['a short id', visitor, 'abc'],
  ['a text as id', visitor, 'Hello, I am a text in the id !!!'],
  ['a huge id', visitor, 'a'.repeat(100_000)],
  ['nothing', undefined],
  ['null', null],
  ['a text', 'hello'],
  ['a list', [visitor]],
  ['no talent', { ...visitor, talent: undefined }],
  ['an unknown talent', { ...visitor, talent: 'nobody' }],
  ['no avatar', { ...visitor, avatar: undefined }],
  ['an unknown avatar choice', { ...visitor, avatar: { ...avatar, hairStyle: 'nothing like this' } }],
  ['an avatar choice every object has', { ...visitor, avatar: { ...avatar, hairStyle: 'constructor' } }],
  ['an avatar choice in a list', { ...visitor, avatar: { ...avatar, hairStyle: [avatar.hairStyle] } }],
  ['an avatar with a choice missing', { ...visitor, avatar: { ...avatar, hairStyle: undefined } }],
  ['an unknown area', { ...visitor, area: 'lounge' }],
  ['an area every object has', { ...visitor, area: 'toString' }],
  ['no tile', { ...visitor, tile: undefined }],
  ['a tile outside the room', { ...visitor, tile: { x: -1, y: 500 } }],
  ['a tile under furniture', { ...visitor, tile: { x: blocked.x, y: blocked.y } }],
  ['the tile of the crew', { ...visitor, tile: { x: crew.x, y: crew.y } }],
  ['half a tile', { ...visitor, tile: { x: entry.x + 0.5, y: entry.y } }],
  ['a tile in text', { ...visitor, tile: { x: String(entry.x), y: String(entry.y) } }],
  ['no facing', { ...visitor, facing: undefined }],
  ['an unknown facing', { ...visitor, facing: 'up' }],
  ['no walks', { ...visitor, walks: undefined }],
  ['half a walk', { ...visitor, walks: 0.5 }],
  ['walks below zero', { ...visitor, walks: -1 }],
  ['a huge one', { ...visitor, more: 'x'.repeat(100_000) }],
])('a visitor with %s is ignored', (_, raw, from = id) => {
  expect(checkVisitor(from as string, raw)).toBeUndefined()
})

test('each kind of message has its check', () => {
  const place = { area: 'galley', tile: visitor.tile, walks: 1 }
  expect(checkMessage('walk', place)).toEqual(place)
  for (const phrase of PHRASE_IDS) expect(checkMessage('phrase', { phrase, area: 'galley' })).toEqual({ phrase, area: 'galley' })
  for (const emote of EMOTES) expect(checkMessage('emote', { emote, area: 'galley' })).toEqual({ emote, area: 'galley' })
  for (const ago of [0, 90_000, null]) expect(checkMessage('takeoff', { ago })).toEqual({ ago })
})

test.each<[string, unknown, unknown]>([
  ['a walk to a tile that is not free', 'walk', { area: 'galley', tile: { x: blocked.x, y: blocked.y }, walks: 1 }],
  ['a walk in an unknown area', 'walk', { area: 'lounge', tile: visitor.tile, walks: 1 }],
  ['a walk without its number', 'walk', { area: 'galley', tile: visitor.tile }],
  ['an unknown phrase', 'phrase', { phrase: 'Anything typed', area: 'galley' }],
  ['a phrase every object has', 'phrase', { phrase: 'constructor', area: 'galley' }],
  ['a phrase in an unknown area', 'phrase', { phrase: 'hello', area: 'lounge' }],
  ['an unknown emote', 'emote', { emote: 'stand', area: 'galley' }],
  ['an emote without its area', 'emote', { emote: 'wave' }],
  ['a huge phrase', 'phrase', { phrase: 'hello', area: 'galley', more: 'x'.repeat(100_000) }],
  ['a takeoff without content', 'takeoff', undefined],
  ['a takeoff without its time', 'takeoff', {}],
  ['a takeoff still to come', 'takeoff', { ago: -1 }],
  ['a takeoff with a text as time', 'takeoff', { ago: '90000' }],
  ['a huge takeoff', 'takeoff', { ago: 0, more: 'x'.repeat(100_000) }],
  ['an unknown kind', 'shout', {}],
  ['a kind every object has', 'constructor', {}],
])('%s is ignored', (_, kind, raw) => {
  expect(checkMessage(kind as 'walk', raw)).toBeUndefined()
})

test('only the fields of the contract go through', () => {
  const extra = { name: 'Someone', email: 'a@b.c' }
  const passed = [
    checkVisitor(id, { ...visitor, ...extra, avatar: { ...avatar, ...extra }, tile: { ...visitor.tile, ...extra } }),
    checkMessage('walk', { area: 'galley', tile: { ...visitor.tile, ...extra }, walks: 1, ...extra }),
    checkMessage('phrase', { phrase: 'hello', area: 'galley', ...extra }),
    checkMessage('emote', { emote: 'wave', area: 'galley', ...extra }),
    checkMessage('takeoff', { ago: 0, ...extra }),
  ]
  expect(passed).toEqual([{ id, ...visitor }, { area: 'galley', tile: visitor.tile, walks: 1 }, { phrase: 'hello', area: 'galley' }, { emote: 'wave', area: 'galley' }, { ago: 0 }])
})

test('only the published site uses the public channel', () => {
  expect(channelFor('lucianocastrillo.github.io')).toBe('airport')
  for (const host of ['localhost', '127.0.0.1', '192.168.0.10', 'someone.github.io']) expect(channelFor(host)).toBe('airport-local')
})
