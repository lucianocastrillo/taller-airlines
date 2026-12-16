import { useEffect, useRef } from 'react'
import { terminalFloor } from '../art/terminalFloor.ts'
import { HALF_HEIGHT } from '../engine/iso.ts'
import { drawSprite, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'
import { avatarPixels, drawAvatar, type Action, type AvatarLook, type Facing } from './avatar.ts'
import styles from './AvatarCanvas.module.css'

// Room for any look in any pose, in art pixels, with the point between the feet at FEET.
export const CANVAS_SIZE = { width: 36, height: 44 }
export const FEET = { x: 18, y: 39 }

const floor = terminalFloor(palette.floor.mist)
const tile: Sprite = { size: [1, 1], height: 0, draw: (context) => floor(context, 0, 0) }
// With the part of the tile that is below the avatar.
export const HEIGHT_ON_TILE = 54

type Props = { look: AvatarLook; facing: Facing; action: Action; scale: number; onTile?: boolean }

// The avatar inside a panel, moving on its own. A gesture starts when it appears or its props change. Scale 1 is the size it has in the world.
export function AvatarCanvas({ look, facing, action, scale, onTile = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const width = CANVAS_SIZE.width * scale
  const height = (onTile ? HEIGHT_ON_TILE : CANVAS_SIZE.height) * scale

  useEffect(() => {
    const context = ref.current!.getContext('2d')!
    let request = 0
    let shown: unknown
    const start = performance.now()
    function draw(now: number) {
      // The time of a screen frame can be a little before the start.
      const time = Math.max(0, now - start)
      // The same picture is the same array, and most screen frames repeat it.
      const pixels = avatarPixels(look, facing, action, time)
      if (pixels !== shown) {
        shown = pixels
        context.clearRect(0, 0, width, height)
        if (onTile) {
          context.save()
          context.imageSmoothingEnabled = false
          context.scale(scale, scale)
          drawSprite(context, tile, FEET.x, FEET.y - HALF_HEIGHT, 0)
          context.restore()
        }
        drawAvatar(context, look, { x: FEET.x * scale, y: FEET.y * scale, scale, facing, action, time })
      }
      request = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(request)
  }, [look, facing, action, scale, onTile, width, height])

  return (
    <canvas
      ref={ref}
      className={styles.canvas}
      width={width}
      height={height}
      // One canvas pixel covers 2 CSS pixels, as in the world.
      style={{ width: width * 2, height: height * 2 }}
    />
  )
}
