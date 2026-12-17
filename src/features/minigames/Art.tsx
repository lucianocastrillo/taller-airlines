import { useEffect, useRef } from 'react'
import styles from './MiniGame.module.css'

type Props = { width: number; height: number; draw: (context: CanvasRenderingContext2D) => void }

// A drawing in art pixels, painted again every time it renders. What it shows is always said in text too.
export function Art({ width, height, draw }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = ref.current!.getContext('2d')!
    context.clearRect(0, 0, width, height)
    draw(context)
  })
  // One canvas pixel covers 2 CSS pixels, as in the world.
  return <canvas ref={ref} className={styles.art} width={width} height={height} style={{ width: width * 2, height: height * 2 }} aria-hidden="true" />
}
