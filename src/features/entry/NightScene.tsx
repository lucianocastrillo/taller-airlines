import { useEffect, useRef } from 'react'
import { createNightScene, PLANE_BOX } from '../../art/night/airport.ts'
import { scaleFor } from '../../engine/iso.ts'
import styles from './EntryScreen.module.css'

// The least art pixels of the free area for a larger scale: the plane with some of the airport around it.
const MIN_SIZE = { width: 220, height: 200 }

// The airport at night behind the whole first screen. Its own box is the area the text leaves free, and the plane goes there.
export function NightScene() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const context = canvas.getContext('2d')!
    const free = canvas.parentElement!
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let shown = ''
    let drawScene: ReturnType<typeof createNightScene>
    let start: number | undefined
    // The browser stops calling it while the tab is hidden.
    let request = requestAnimationFrame(function frame(now) {
      request = requestAnimationFrame(frame)
      start ??= now
      const { devicePixelRatio, innerWidth, innerHeight } = window
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = free
      // Whole device pixels per art pixel.
      const fit = Math.min(offsetWidth / MIN_SIZE.width, offsetHeight / MIN_SIZE.height)
      const scale = Math.max(scaleFor(devicePixelRatio), Math.floor(fit * devicePixelRatio) / devicePixelRatio)
      const width = Math.ceil(innerWidth / scale)
      const height = Math.ceil(innerHeight / scale)
      const bottom = (offsetTop + offsetHeight) / scale
      const nose = {
        x: Math.round((offsetLeft + offsetWidth / 2) / scale - (PLANE_BOX.left + PLANE_BOX.right) / 2),
        // A little below the middle, with the terminal over it, and whole when there is no room to spare.
        y: Math.floor(Math.min(bottom - PLANE_BOX.bottom, (offsetTop + offsetHeight * 0.62) / scale)),
      }
      const size = [scale, width, height, nose.x, nose.y].join()
      const resized = size !== shown
      if (resized) {
        shown = size
        canvas.width = width
        canvas.height = height
        canvas.style.width = `${width * scale}px`
        canvas.style.height = `${height * scale}px`
        drawScene = createNightScene(width, height, nose)
      }
      if (resized || !reducedMotion.matches) drawScene(context, reducedMotion.matches ? 0 : now - start)
    })
    return () => cancelAnimationFrame(request)
  }, [])

  return (
    <div className={styles.free} aria-hidden="true">
      <canvas ref={ref} className={styles.scene} />
    </div>
  )
}
