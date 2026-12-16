import { createRoomDrawer, type Marks } from './drawRoom.ts'
import { scaleFor, tileAt, viewOf, type View } from './iso.ts'
import type { Character, Facing, Room, Tile } from './room.ts'
import { steps } from './route.ts'
import type { Walker } from './walker.ts'

const REFUSED_MS = 600

// Each arrow is the direction to its right on the screen: up goes to the top right.
const arrows: Record<string, Facing> = { ArrowUp: 'NE', ArrowRight: 'SE', ArrowDown: 'SW', ArrowLeft: 'NW' }

// Draws the room on the canvas, filling its parent, until the returned function is called.
// The view follows the player, who walks with clicks, taps and the arrow keys.
// The other characters are read on every frame, so moving them is changing their x and y.
export function runRoom(canvas: HTMLCanvasElement, room: Room, player: Walker & Character, others: Character[]) {
  const place = canvas.parentElement!
  const context = canvas.getContext('2d')!
  const drawRoom = createRoomDrawer(room)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let view: View
  let lastTime: number | undefined
  // Where the mouse is, in CSS pixels of the window.
  let mouse: { clientX: number; clientY: number } | null = null
  let refused: { tile: Tile; until: number } | null = null

  // The browser stops asking for frames while the tab is hidden, and so does all animation.
  let request = requestAnimationFrame(function frame(time) {
    request = requestAnimationFrame(frame)
    // After a hidden tab the walk goes on from where it was, instead of jumping ahead.
    player.advance(Math.min(time - (lastTime ?? time), 100))
    lastTime = time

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
    drawRoom(context, view, [player, ...others], marks, reducedMotion.matches ? 0 : time)
  })

  function tileUnder({ clientX, clientY }: { clientX: number; clientY: number }) {
    const corner = canvas.getBoundingClientRect()
    return tileAt(room, view, clientX - corner.left, clientY - corner.top)
  }
  async function walkTo(tile: Tile) {
    if ((await player.walkTo(tile)) === 'unreachable') refused = { tile, until: lastTime! + REFUSED_MS }
  }

  function onClick(event: MouseEvent) {
    const tile = tileUnder(event)
    if (tile) walkTo(tile)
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
    walkTo({ x: player.tile.x + step.x, y: player.tile.y + step.y })
  }
  canvas.addEventListener('click', onClick)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerleave', onPointerLeave)
  canvas.addEventListener('keydown', onKeyDown)

  return () => {
    cancelAnimationFrame(request)
    canvas.removeEventListener('click', onClick)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerleave', onPointerLeave)
    canvas.removeEventListener('keydown', onKeyDown)
  }
}
