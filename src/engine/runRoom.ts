import type { Person } from '../live/people.ts'
import { createRoomDrawer, type Marks } from './drawRoom.ts'
import { DOOR_HEIGHT, doorAt, HALF_HEIGHT, HALF_WIDTH, scaleFor, tileAt, toPixels, viewOf, type View } from './iso.ts'
import type { Character, Facing, Room, Tile } from './room.ts'
import { steps, straightEnd } from './route.ts'
import { getPhase } from './travel.ts'
import type { Walker } from './walker.ts'

const REFUSED_MS = 600
// Between a name or a bubble and the edge of the place, in CSS pixels.
const LABEL_GAP = 4
// Around the sign of a door, for its glow. In CSS pixels.
const SIGN_GAP = 8
// What the crew button covers, in art pixels: the body, up to the top of the tallest hat.
const CREW_WIDTH = 24
const CREW_HEIGHT = 38
// The status over the crew member, in CSS pixels.
const CREW_STATUS_HEIGHT = 28
// Between speech bubbles, and between the last one and the head: room for their outlines and the tail. In CSS pixels.
const BUBBLE_GAP = 8

// Each arrow is the direction to its right on the screen: up goes to the top right.
const arrows: Record<string, Facing> = { ArrowUp: 'NE', ArrowRight: 'SE', ArrowDown: 'SW', ArrowLeft: 'NW' }

// Draws the room on the canvas, filling its parent, until the returned function is called.
// The view follows the player, who walks with clicks, taps and the arrow keys.
// The other characters are read on every frame, so moving them is changing their x and y.
// The signs are one per door, in the same order, next to the canvas.
// The one of a door out of view waits at the edge. The crew button goes over the crew member.
// The name of the player goes above them, and over it the children of bubbles, oldest first. They are read on every frame.
// advancePeople moves the other visitors of the room and returns them. Their names go over their heads, and over them what they say.
export function runRoom(
  canvas: HTMLCanvasElement,
  room: Room,
  player: Walker & Character,
  others: Character[],
  signs: HTMLElement[],
  crewButton: HTMLElement,
  playerName: HTMLElement,
  bubbles: HTMLElement,
  advancePeople: () => Person[],
) {
  const place = canvas.parentElement!
  const context = canvas.getContext('2d')!
  const drawRoom = createRoomDrawer(room)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let view: View
  let lastTime: number | undefined
  // Where the mouse is, in CSS pixels of the window.
  let mouse: { clientX: number; clientY: number } | null = null
  let refused: { tile: Tile; until: number } | null = null
  let heldKey: string | null = null

  // The browser stops asking for frames while the tab is hidden, and so does all animation.
  let request = requestAnimationFrame(function frame(time) {
    request = requestAnimationFrame(frame)
    // After a hidden tab the walk goes on from where it was, instead of jumping ahead.
    player.advance(Math.min(time - (lastTime ?? time), 100))
    lastTime = time
    const people = advancePeople()

    // Checked on every frame because moving to a screen of another density changes no size.
    const density = window.devicePixelRatio
    const scale = scaleFor(density)
    // The canvas starts on a whole device pixel, up to one before its place. The place clips what is left over.
    const { left, top, width: placeWidth, height: placeHeight } = place.getBoundingClientRect()
    canvas.style.left = `${Math.floor(left * density) / density - left}px`
    canvas.style.top = `${Math.floor(top * density) / density - top}px`
    // One canvas pixel is one art pixel.
    const width = Math.ceil((placeWidth + 1 / density) / scale)
    const height = Math.ceil((placeHeight + 1 / density) / scale)
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    canvas.style.width = `${width * scale}px`
    canvas.style.height = `${height * scale}px`

    view = viewOf(room, player, width, height, scale)
    const marks: Marks = {
      // Looked up on every frame because the room moves under a mouse that stands still.
      pointed: mouse && tileUnder(mouse),
      destination: player.destination,
      refused: refused && time < refused.until ? refused.tile : null,
    }
    drawRoom(context, view, [player, ...others, ...people], marks, reducedMotion.matches ? 0 : time)
    placeCrewButton()
    people.forEach(placeName)
    placeOthersBubbles(people)
    placeBubbles(people)
    placeSigns()
  })

  function placeName(person: Person) {
    const corner = toPixels(person)
    const x = (view.x + corner.x) * view.scale
    // Everyone is as tall as the crew.
    const y = (view.y + corner.y + HALF_HEIGHT - CREW_HEIGHT) * view.scale
    person.head = { x, y }
    // Moved without changing the layout, which would be slow with a full room.
    if (person.label) person.label.style.transform = `translate(${Math.round(x)}px, ${Math.round(y - person.nameUp * view.scale)}px) translate(-50%, -100%)`
  }

  // Over the name, moved as needed to stay whole inside the place: that of someone out of view waits at the edge.
  function placeOthersBubbles(people: Person[]) {
    const { width, height } = place.getBoundingClientRect()
    // All the sizes are read before anything moves, so the layout is worked out once.
    const sized = people.flatMap(({ head, nameUp, label, bubble }) =>
      bubble ? [{ bubble, x: head!.x, bottom: head!.y - nameUp * view.scale - (label?.offsetHeight ?? 0) - BUBBLE_GAP, w: bubble.offsetWidth, h: bubble.offsetHeight }] : [],
    )
    for (const { bubble, x, bottom, w, h } of sized) {
      const left = Math.round(Math.max(LABEL_GAP, Math.min(width - w - LABEL_GAP, x - w / 2)))
      const top = Math.round(Math.max(LABEL_GAP, Math.min(height - h - BUBBLE_GAP, bottom - h)))
      bubble.style.visibility = 'visible'
      bubble.style.transform = `translate(${left}px, ${top}px)`
      bubble.style.setProperty('--tail', `${Math.round(Math.max(BUBBLE_GAP, Math.min(w - BUBBLE_GAP, x - left)))}px`)
    }
  }

  function placeCrewButton() {
    const corner = toPixels(room.crew)
    crewButton.style.left = `${(view.x + corner.x - CREW_WIDTH / 2) * view.scale}px`
    crewButton.style.top = `${(view.y + corner.y + HALF_HEIGHT - CREW_HEIGHT) * view.scale}px`
    crewButton.style.width = `${CREW_WIDTH * view.scale}px`
    crewButton.style.height = `${CREW_HEIGHT * view.scale}px`
  }

  // The name just above the head, then the newest bubble and the older ones over it, each moved as needed to stay whole inside the place.
  // An older one that no longer fits under the top edge is hidden. The name goes up to leave the names of the others in view.
  function placeBubbles(people: Person[]) {
    const { width } = place.getBoundingClientRect()
    const corner = toPixels(player)
    const x = (view.x + corner.x) * view.scale
    // The player is as tall as the crew.
    let bottom = (view.y + corner.y + HALF_HEIGHT - CREW_HEIGHT) * view.scale - BUBBLE_GAP
    const names = people.flatMap(({ head, nameUp, label }) => (label ? [{ x: head!.x, bottom: head!.y - nameUp * view.scale, label }] : []))
    for (const { x: center, bottom: other, label } of names.sort((a, b) => b.bottom - a.bottom)) {
      const beside = Math.abs(center - x) >= (label.offsetWidth + playerName.offsetWidth) / 2
      const top = other - label.offsetHeight - LABEL_GAP
      if (!beside && other > bottom - playerName.offsetHeight - LABEL_GAP && top < bottom) bottom = top
    }
    const newestFirst = ([...bubbles.children] as HTMLElement[]).reverse()
    ;[playerName, ...newestFirst].forEach((bubble, i) => {
      const above = Math.round(bottom - bubble.offsetHeight)
      const top = i <= 1 ? Math.max(LABEL_GAP, above) : above
      const maxLeft = width - bubble.offsetWidth - LABEL_GAP
      const left = Math.round(Math.max(LABEL_GAP, Math.min(maxLeft, x - bubble.offsetWidth / 2)))
      bubble.style.visibility = top >= LABEL_GAP ? 'visible' : 'hidden'
      bubble.style.left = `${left}px`
      bubble.style.top = `${top}px`
      bubble.style.setProperty('--tail', `${Math.round(x - left)}px`)
      bottom = top - BUBBLE_GAP
    })
  }

  // Each over its doorway, moved as little as needed to stay whole inside the place, off the crew member, the player and
  // the other signs.
  function placeSigns() {
    const { width, height } = place.getBoundingClientRect()
    const person = (tile: Tile, halfWidth: number, over: number) => {
      const corner = toPixels(tile)
      const x = (view.x + corner.x) * view.scale
      const feet = (view.y + corner.y + HALF_HEIGHT) * view.scale
      return {
        left: x - halfWidth - SIGN_GAP,
        right: x + halfWidth + SIGN_GAP,
        top: feet - CREW_HEIGHT * view.scale - over - SIGN_GAP,
        bottom: feet + SIGN_GAP,
      }
    }
    const body = (CREW_WIDTH / 2) * view.scale
    const taken = [
      person(room.crew, body, CREW_STATUS_HEIGHT),
      person(player, Math.max(body, playerName.offsetWidth / 2), BUBBLE_GAP + playerName.offsetHeight),
    ]
    signs.forEach((sign, i) => {
      const door = room.doors[i]
      const corner = toPixels(door)
      const { offsetWidth, offsetHeight } = sign
      const maxLeft = width - offsetWidth - SIGN_GAP
      const maxTop = height - offsetHeight - SIGN_GAP
      const x = (view.x + corner.x + (door.facing === 'SW' ? HALF_WIDTH : -HALF_WIDTH) / 2) * view.scale - offsetWidth / 2
      const y = (view.y + corner.y + HALF_HEIGHT / 2 - DOOR_HEIGHT) * view.scale - offsetHeight
      const wanted = { left: Math.max(SIGN_GAP, Math.min(maxLeft, x)), top: Math.max(SIGN_GAP, Math.min(maxTop, y)) }
      const lefts = [wanted.left, ...taken.flatMap(({ left, right }) => [left - offsetWidth, right])]
      const tops = [wanted.top, ...taken.flatMap(({ top, bottom }) => [top - offsetHeight, bottom])]
      const moved = (spot: typeof wanted) => Math.hypot(spot.left - wanted.left, spot.top - wanted.top)
      const [spot = wanted] = lefts
        .flatMap((left) => tops.map((top) => ({ left, top })))
        .filter(
          ({ left, top }) =>
            left >= SIGN_GAP &&
            left <= maxLeft &&
            top >= SIGN_GAP &&
            top <= maxTop &&
            taken.every((box) => left + offsetWidth <= box.left || left >= box.right || top + offsetHeight <= box.top || top >= box.bottom),
        )
        .sort((a, b) => moved(a) - moved(b))
      sign.style.visibility = 'visible'
      sign.style.left = `${Math.round(spot.left)}px`
      sign.style.top = `${Math.round(spot.top)}px`
      // Twice the gap, so that a finger does not press both.
      const gap = 2 * SIGN_GAP
      taken.push({ left: spot.left - gap, right: spot.left + offsetWidth + gap, top: spot.top - gap, bottom: spot.top + offsetHeight + gap })
    })
  }
  function tileUnder({ clientX, clientY }: { clientX: number; clientY: number }) {
    const corner = canvas.getBoundingClientRect()
    const point = [clientX - corner.left, clientY - corner.top] as const
    return tileAt(room, view, ...point) ?? doorAt(room, view, ...point)
  }
  async function walkTo(tile: Tile) {
    if (getPhase()) return
    if ((await player.walkTo(tile)) === 'unreachable') refused = { tile, until: lastTime! + REFUSED_MS }
  }

  function onClick(event: MouseEvent) {
    const tile = tileUnder(event)
    if (!tile) return
    onRelease()
    walkTo(tile)
  }
  function onPointerMove({ pointerType, clientX, clientY }: PointerEvent) {
    if (pointerType === 'mouse') mouse = { clientX, clientY }
  }
  function onPointerLeave() {
    mouse = null
  }
  function onKeyDown(event: KeyboardEvent) {
    // With a modifier they are shortcuts of the browser, such as going back.
    if (!(event.key in arrows) || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const step = steps[arrows[event.key]]
    heldKey = event.repeat && !getPhase() ? event.key : null
    player.heading = heldKey ? straightEnd(room, player.tile, step) : null
    walkTo({ x: player.tile.x + step.x, y: player.tile.y + step.y })
  }
  function onKeyUp(event: KeyboardEvent) {
    if (event.key === heldKey) onRelease()
  }
  // Also when the focus goes away, because then the key comes up somewhere else.
  function onRelease() {
    heldKey = null
    player.heading = null
  }
  canvas.addEventListener('click', onClick)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerleave', onPointerLeave)
  // On the place, so that the arrows also walk while the crew button or a sign has the focus.
  place.addEventListener('keydown', onKeyDown)
  place.addEventListener('keyup', onKeyUp)
  place.addEventListener('focusout', onRelease)

  return () => {
    cancelAnimationFrame(request)
    canvas.removeEventListener('click', onClick)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerleave', onPointerLeave)
    place.removeEventListener('keydown', onKeyDown)
    place.removeEventListener('keyup', onKeyUp)
    place.removeEventListener('focusout', onRelease)
  }
}
