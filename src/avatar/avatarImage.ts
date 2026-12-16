import { avatarPixels, drawAvatar, type Action, type AvatarLook, type Facing } from './avatar.ts'
import { CANVAS_SIZE, FEET } from './AvatarCanvas.tsx'

// The same picture is the same array, so each one is painted once.
const images = new WeakMap<object, HTMLCanvasElement>()

// Draws the avatar in the world with its feet at 0, 0. One image per frame instead of hundreds of rectangles.
export function drawAvatarImage(context: CanvasRenderingContext2D, look: AvatarLook, facing: Facing, action: Action, time: number) {
  const pixels = avatarPixels(look, facing, action, time)
  let image = images.get(pixels)
  if (!image) {
    image = document.createElement('canvas')
    image.width = CANVAS_SIZE.width
    image.height = CANVAS_SIZE.height
    drawAvatar(image.getContext('2d')!, look, { ...FEET, scale: 1, facing, action, time })
    images.set(pixels, image)
  }
  context.drawImage(image, -FEET.x, -FEET.y)
}
