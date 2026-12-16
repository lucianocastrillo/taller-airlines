import { createRoomDrawer } from './drawRoom.ts'
import { scaleFor, tileAt, viewOf, type View } from './iso.ts'
import type { Character, Room, Tile } from './room.ts'

// Draws the room on the canvas, filling its parent, until the returned function is called.
// The characters and the focus are read on every frame, so moving them is changing their x and y.
export function runRoom(canvas: HTMLCanvasElement, room: Room, characters: Character[], focus: Tile) {
  const place = canvas.parentElement!
  const context = canvas.getContext('2d')!
  const drawRoom = createRoomDrawer(room)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let view: View
  let marked: Tile | null = null

  // The browser stops asking for frames while the tab is hidden, and so does all animation.
  let request = requestAnimationFrame(function frame(time) {
    request = requestAnimationFrame(frame)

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

    view = viewOf(room, focus, width, height, scale)
    drawRoom(context, view, characters, marked, reducedMotion.matches ? 0 : time)
  })

  function onClick(event: MouseEvent) {
    const corner = canvas.getBoundingClientRect()
    marked = tileAt(room, view, event.clientX - corner.left, event.clientY - corner.top)
  }
  canvas.addEventListener('click', onClick)

  return () => {
    cancelAnimationFrame(request)
    canvas.removeEventListener('click', onClick)
  }
}
