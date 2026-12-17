import { getTalents, VISITOR_ID } from '../data/talents.ts'
import { areas } from '../engine/areas.ts'
import { createGesture, type Emote } from '../engine/gesture.ts'
import { HALF_HEIGHT, HALF_WIDTH, toPixels } from '../engine/iso.ts'
import { player } from '../engine/player.ts'
import type { Character, Tile } from '../engine/room.ts'
import { findRoute, sameTile } from '../engine/route.ts'
import { getArea, subscribe as subscribeToTravel } from '../engine/travel.ts'
import { createWalker, TILE_MS, type Walker } from '../engine/walker.ts'
import type { Messages, Visitor } from './contract.ts'
import { getOnline, listen, myId, subscribe as subscribeToOnline } from './live.ts'

// The other visitors in the room of the player, who walk in it as the player does.

// A room draws 30 people, with the player.
const MAX_OTHERS = 29
// Whoever is found standing farther than this, in tiles, is put there instead of walking.
const NEAR = 6
// What a name takes, in art pixels, with the longest name and a gap.
const NAME_WIDTH = 30
const NAME_HEIGHT = 9

export type Person = Character & {
  id: string
  /** As nameOf says. */
  name: string
  visitor: Visitor
  walker: Walker
  gesture: ReturnType<typeof createGesture>
  /** Where in their tile they stop, from its center. Null while they walk on. */
  spot: Tile | null
  /** How far from where they walk they are drawn, on the way to the spot or back. */
  shift: Tile
  /** How much the name goes up to leave the ones under it free, in art pixels. */
  nameUp: number
  /** World puts the element of the name here. */
  label: HTMLElement | null
  /** SpeechBubbles puts the element of what they say here. */
  bubble: HTMLElement | null
  /** Where the top of the head was in the last frame, in CSS pixels from the corner of the world. */
  head?: { x: number; y: number }
  movedAt: number
}

// In the order they appeared.
const people = new Map<string, Person>()
let shown: Person[] = []
let shownArea = getArea()
// The last walk each visitor told, also from other rooms: it can arrive before the news that they entered this one.
const heard = new Map<string, Messages['walk']>()
// The gestures in this room of those who are not in it yet, for the same reason.
const early = new Map<string, Emote>()
const listeners = new Set<() => void>()

/** Calls the listener when someone appears, leaves or changes. Returns the function that stops it. */
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The first name of their demo talent, or a generic one for a typed name, which never travels. */
export function nameOf({ talent }: Visitor) {
  return talent === VISITOR_ID ? 'Visitor' : getTalents().find(({ id }) => id === talent)!.name.split(' ')[0]
}

/** The other people drawn in the room. */
export function getPeople() {
  return shown
}

/** Where the top of someone's head is, in CSS pixels from the corner of the world, or undefined if they are not in the room. Ask on every frame. */
export function headOf(id: string) {
  return people.get(id)?.head
}

/** Moves everyone to where they are now. Call it once per frame. */
export function advancePeople() {
  people.forEach(advance)
  return shown
}

function update() {
  const area = getArea()
  if (area !== shownArea) {
    people.clear()
    early.clear()
  }
  shownArea = area
  const online = new Map(getOnline()?.map((visitor) => [visitor.id, visitor]))
  for (const id of heard.keys()) if (!online.has(id)) heard.delete(id)
  for (const id of early.keys()) if (!online.has(id)) early.delete(id)
  for (const id of people.keys()) if (online.get(id)?.area !== area) people.delete(id)
  for (const [id, visitor] of online) {
    if (id === myId || visitor.area !== area) continue
    let person = people.get(id)
    if (!person) {
      if (people.size === MAX_OTHERS) continue
      person = createPerson(visitor)
      people.set(id, person)
      person.gesture.play(early.get(id) ?? null)
      early.delete(id)
    }
    person.visitor = visitor
    person.name = nameOf(visitor)
    follow(person)
  }
  shown = [...people.values()]
  listeners.forEach((listener) => listener())
}

function createPerson(visitor: Visitor): Person {
  const { id, tile, facing } = visitor
  const walker = createWalker(areas[visitor.area].room, tile)
  walker.facing = facing
  // So they do not all blink together.
  const blinkOffset = parseInt(id.slice(0, 3), 16)
  const person: Person = {
    id,
    name: '',
    visitor,
    walker,
    gesture: createGesture(walker),
    spot: null,
    shift: { x: 0, y: 0 },
    nameUp: 0,
    label: null,
    bubble: null,
    movedAt: performance.now(),
    ...tile,
    ownShadow: true,
    draw(context, time) {
      // Reduced motion holds the time at 0.
      person.gesture.draw(context, person.visitor.avatar, time && time + blinkOffset)
    },
  }
  stop(person)
  person.shift = person.spot!
  walker.onArrive(() => follow(person))
  return person
}

// Takes them to the newest of the place where they stood and the walk they told.
function follow(person: Person) {
  advance(person)
  const { walker, visitor } = person
  const walk = heard.get(person.id)
  const stands = !walk || visitor.walks >= walk.walks
  // They are on their way to appear in another room.
  if (!stands && walk.area !== visitor.area) return
  const { tile } = stands ? visitor : walk
  const { room } = areas[visitor.area]
  const route = findRoute(room, walker.tile, (other) => sameTile(other, tile))
  if (!route || (stands && route.length > NEAR)) {
    person.spot = null
    walker.enter(room, tile, visitor.facing)
  } else if (route.length || walker.destination) walker.walkTo(tile)
  if (stands && !walker.destination) walker.facing = visitor.facing
}

// By the clock and not by the frames, which stop while the tab is hidden.
function advance(person: Person) {
  const { walker, shift } = person
  const now = performance.now()
  const ms = now - person.movedAt
  person.movedAt = now
  // Before the walk too, which can start and end between two frames of a hidden tab.
  person.gesture.update()
  for (let left = ms; left > 0 && walker.destination; left -= 100) walker.advance(Math.min(left, 100))

  if (walker.destination && !sameTile(walker.destination, walker.tile)) person.spot = null
  else if (!person.spot || (!isBehind(person.spot) && playerStandsOn(walker.tile))) stop(person)
  const spot = person.spot ?? { x: 0, y: 0 }
  person.shift = { x: approach(shift.x, spot.x, ms / TILE_MS), y: approach(shift.y, spot.y, ms / TILE_MS) }
  person.x = walker.x + person.shift.x
  person.y = walker.y + person.shift.y
  // Down to the head again when the names under it go away, never past one of them.
  if (person.nameUp && (!person.spot || isNameFree(person, person.nameUp - 1))) person.nameUp--
}

function approach(from: number, to: number, most: number) {
  return from + Math.max(-most, Math.min(most, to - from))
}

// Everyone appears on the same tiles, so whoever stops takes the place in the tile farthest from those already there,
// and keeps it until they walk. All are well inside the tile, for the depth order.
const spots: Tile[] = []
for (let across = -HALF_WIDTH; across <= HALF_WIDTH; across++) {
  for (let down = -HALF_HEIGHT; down <= HALF_HEIGHT; down++) {
    const spot = { x: (down / HALF_HEIGHT + across / HALF_WIDTH) / 2, y: (down / HALF_HEIGHT - across / HALF_WIDTH) / 2 }
    if (Math.abs(spot.x) <= 0.4 && Math.abs(spot.y) <= 0.4) spots.push(spot)
  }
}

function stop(person: Person) {
  const { tile } = person.walker
  const taken = [...people.values()].flatMap((other) => (other !== person && other.spot && sameTile(other.walker.tile, tile) ? [other.spot] : []))
  // One person stands beside the player, with their gestures in view. More would cover the player, so they go behind.
  const behind = taken.length > 0 && playerStandsOn(tile)
  if (playerStandsOn(tile)) taken.push({ x: 0, y: 0 })
  const room = (spot: Tile) => Math.min(...taken.map((other) => distance(spot, other)))
  person.spot = taken.length ? spots.filter((spot) => !behind || isBehind(spot)).reduce((best, spot) => (room(spot) > room(best) ? spot : best)) : { x: 0, y: 0 }
  person.nameUp = 0
  while (!isNameFree(person, person.nameUp)) person.nameUp++
}

// On the screen.
function distance(a: Tile, b: Tile) {
  const [from, to] = [toPixels(a), toPixels(b)]
  return Math.hypot(from.x - to.x, from.y - to.y)
}

// Behind the player, who is at the center and has to stay in view.
function isBehind({ x, y }: Tile) {
  return x + y < 0
}

function playerStandsOn(tile: Tile) {
  return !player.destination && sameTile(player.tile, tile)
}

// Whether the name, that much up, leaves the names of those who stand and the icon of the crew member in view.
function isNameFree(person: Person, up: number) {
  const { x, y } = namePlace(person, up)
  const crew = toPixels(areas[person.visitor.area].room.crew)
  // The icon is taller than a name.
  const taken = [crew, { x: crew.x, y: crew.y - 5 }]
  for (const other of people.values()) if (other !== person && other.spot) taken.push(namePlace(other, other.nameUp))
  return taken.every((other) => Math.abs(other.x - x) >= NAME_WIDTH || Math.abs(other.y - y) >= NAME_HEIGHT)
}

function namePlace({ walker: { tile }, spot }: Person, up: number) {
  const { x, y } = toPixels({ x: tile.x + spot!.x, y: tile.y + spot!.y })
  return { x, y: y - up }
}

subscribeToOnline(update)
subscribeToTravel(update)
listen('walk', ({ id }, walk) => {
  heard.set(id, walk)
  const person = people.get(id)
  if (person) follow(person)
})
listen('emote', ({ id }, { emote, area }) => {
  if (area !== getArea()) return
  const person = people.get(id)
  if (!person) return void early.set(id, emote)
  // To where they are now: without frames, a walk that is over would still be in course.
  advance(person)
  person.gesture.play(emote)
  person.gesture.update()
})
