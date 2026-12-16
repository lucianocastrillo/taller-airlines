import { useEffect, useRef } from 'react'
import { palette } from '../ui/palette.ts'
import styles from './World.module.css'

const SCALE = 2
const TILE = 16

// Place for the room engine. Until then, a plain floor in the shared palette and scale.
export function World() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const place = canvas.parentElement!
    const observer = new ResizeObserver(() => {
      // One canvas pixel covers SCALE CSS pixels; the rounded-up remainder is clipped by the place.
      canvas.width = Math.ceil(place.clientWidth / SCALE)
      canvas.height = Math.ceil(place.clientHeight / SCALE)
      canvas.style.width = `${canvas.width * SCALE}px`
      canvas.style.height = `${canvas.height * SCALE}px`

      const context = canvas.getContext('2d')!
      for (let y = 0; y < canvas.height; y += TILE) {
        for (let x = 0; x < canvas.width; x += TILE) {
          context.fillStyle = (x + y) % (2 * TILE) === 0 ? palette.wood.oak.base : palette.wood.walnut.base
          context.fillRect(x, y, TILE, TILE)
        }
      }
    })
    observer.observe(place)
    return () => observer.disconnect()
  }, [])

  return <canvas ref={ref} className={styles.canvas} />
}
