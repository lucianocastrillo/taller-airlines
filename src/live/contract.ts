import type { Action } from '../avatar/avatar.ts'
import { wardrobe } from '../avatar/wardrobe.ts'
import { AREA_IDS, TALENT_IDS, type AreaId, type Avatar } from '../data/talents.ts'
import { areas } from '../engine/areas.ts'
import type { Facing, Tile } from '../engine/room.ts'
import { isFree, steps } from '../engine/route.ts'

// Everything that travels between visitors. The key is public, so anyone can send anything: what arrives is
// checked here, and so is what leaves. Each check copies only the fields it knows, or returns undefined.

// The phrases anyone can say, in the order of their buttons. Only the id travels, and each game looks up its text here.
export const PHRASES = {
  hello: 'Hi!',
  welcome: 'Welcome to Taller!',
  'just-landed': 'Just landed!',
  'first-day': "It's my first day!",
  laptop: "Where's my laptop?",
  help: 'Need a hand?',
  mate: 'Mate, anyone?',
  'on-board': 'See you on board!',
}
export type PhraseId = keyof typeof PHRASES
export const PHRASE_IDS = Object.keys(PHRASES) as PhraseId[]
export const EMOTES = ['wave', 'dance', 'thumbs-up'] as const satisfies Action[]

export type Visitor = {
  /** Made at random when the page loads. */
  id: string
  talent: string
  avatar: Avatar
  area: AreaId
  /** Where they stood last. A walk message says where they are going. */
  tile: Tile
  facing: Facing
  /** How many walks they had told when they stood there. A walk message with more is newer, even if it arrives first. */
  walks: number
}

export type Messages = {
  /** The tile they walk to, and how many walks they have told with this one. */
  walk: { area: AreaId; tile: Tile; walks: number }
  /** With the area where it was said: it can arrive before the news that they entered it. */
  phrase: { phrase: PhraseId; area: AreaId }
  emote: { emote: (typeof EMOTES)[number]; area: AreaId }
  /** How many milliseconds ago the shared takeoff started: 0 starts it, and null asks the others. */
  takeoff: { ago: number | null }
}
export type Kind = keyof Messages

// In characters. The largest valid one has less than half.
const MAX_LENGTH = 1000

function isSmallObject(raw: unknown): raw is Record<string, any> {
  return typeof raw === 'object' && raw !== null && JSON.stringify(raw).length <= MAX_LENGTH
}

function isOneOf<T>(list: readonly T[], value: unknown): value is T {
  return list.includes(value as T)
}

export function isVisitorId(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{32}$/.test(value)
}

function checkPlace({ area, tile }: Record<string, any>) {
  if (!isOneOf(AREA_IDS, area) || !Number.isInteger(tile?.x) || !Number.isInteger(tile.y)) return
  if (isFree(areas[area].room, tile)) return { area, tile: { x: tile.x, y: tile.y } as Tile }
}

function isCount(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0
}

function checkAvatar(raw: any) {
  const slots = Object.keys(wardrobe) as (keyof typeof wardrobe)[]
  if (slots.every((slot) => typeof raw?.[slot] === 'string' && Object.hasOwn(wardrobe[slot], raw[slot]))) {
    return Object.fromEntries(slots.map((slot) => [slot, raw[slot]])) as Avatar
  }
}

export function checkVisitor(id: string, raw: unknown): Visitor | undefined {
  if (!isVisitorId(id) || !isSmallObject(raw) || !isOneOf(TALENT_IDS, raw.talent)) return
  const avatar = checkAvatar(raw.avatar)
  const place = checkPlace(raw)
  const { facing, walks } = raw
  if (avatar && place && isOneOf(Object.keys(steps) as Facing[], facing) && isCount(walks)) {
    return { id, talent: raw.talent, avatar, ...place, facing, walks }
  }
}

const checks: { [K in Kind]: (raw: Record<string, any>) => Messages[K] | undefined } = {
  walk(raw) {
    const place = checkPlace(raw)
    if (place && isCount(raw.walks)) return { ...place, walks: raw.walks }
  },
  phrase: ({ phrase, area }) => (isOneOf(PHRASE_IDS, phrase) && isOneOf(AREA_IDS, area) ? { phrase, area } : undefined),
  emote: ({ emote, area }) => (isOneOf(EMOTES, emote) && isOneOf(AREA_IDS, area) ? { emote, area } : undefined),
  takeoff: ({ ago }) => (ago === null || isCount(ago) ? { ago } : undefined),
}

export function checkMessage<K extends Kind>(kind: K, raw: unknown): Messages[K] | undefined {
  if (Object.hasOwn(checks, kind) && isSmallObject(raw)) return checks[kind](raw)
}
