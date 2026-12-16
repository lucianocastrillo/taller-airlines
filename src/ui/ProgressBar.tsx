import { useId } from 'react'
import styles from './ui.module.css'

export function ProgressBar({ label, value, max }: { label: string; value: number; max: number }) {
  const labelId = useId()
  return (
    <div>
      <div className={styles.progressText}>
        <span id={labelId}>{label}</span>
        <span>
          {value} / {max}
        </span>
      </div>
      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div className={styles.progressFill} style={{ width: `${(value / max) * 100}%` }} />
      </div>
    </div>
  )
}
