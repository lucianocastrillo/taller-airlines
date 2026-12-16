import { useId } from 'react'
import styles from './ui.module.css'

type Props = { label: string; value: number; max: number; text?: string }

export function ProgressBar({ label, value, max, text = `${value} / ${max}` }: Props) {
  const labelId = useId()
  return (
    <div>
      <div className={styles.progressText}>
        <span id={labelId}>{label}</span>
        <span>{text}</span>
      </div>
      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuetext={text}
      >
        <div className={styles.progressFill} style={{ width: `${(value / max) * 100}%` }} />
      </div>
    </div>
  )
}
