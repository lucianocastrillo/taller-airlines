import type { Action } from '../avatar/avatar.ts'
import { wardrobe } from '../avatar/wardrobe.ts'
import { AREA_IDS, TALENT_IDS, type AreaId, type Avatar } from '../data/talents.ts'
import { areas } from '../engine/areas.ts'
import type { Tile } from '../engine/room.ts'
import { isFree } from '../engine/route.ts'

// Everything that travels between visitors. The key is public, so anyone can send anything: what arrives is
// checked here, and so is what leaves. Each check copies only the fields it knows, or returns undefined.

export const PHRASE_IDS = ['hello', 'welcome', 'congratulations', 'thanks', 'good-flight'] as const
export const EMOTES = ['wave', 'dance', 'thumbs-up'] as const satisfies Action[]

export type Visitor = {
  /** Made at random when the page loads. */
  id: string
  talent: string
  avatar: Avatar
  area: AreaId
  /** Where they stood last. A walk message says where they are going. */
  tile: Tile
}

export type Messages = {
  /** The tile they walk to. */
  walk: { area: AreaId; tile: Tile }
  phrase: { phrase: (typeof PHRASE_IDS)[number] }
  emote: { emote: (typeof EMOTES)[number] }
  takeoff: {}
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
  if (avatar && place) return { id, talent: raw.talent, avatar, ...place }
}

const checks: { [K in Kind]: (raw: Record<string, any>) => Messages[K] | undefined } = {
  walk: checkPlace,
  phrase: ({ phrase }) => (isOneOf(PHRASE_IDS, phrase) ? { phrase } : undefined),
  emote: ({ emote }) => (isOneOf(EMOTES, emote) ? { emote } : undefined),
  takeoff: () => ({}),
}

export function checkMessage<K extends Kind>(kind: K, raw: unknown): Messages[K] | undefined {
  if (Object.hasOwn(checks, kind) && isSmallObject(raw)) return checks[kind](raw)
}
