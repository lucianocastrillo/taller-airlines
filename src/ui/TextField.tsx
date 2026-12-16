import { useId, type ComponentProps } from 'react'
import styles from './ui.module.css'

export function TextField({ label, error, ...input }: ComponentProps<'input'> & { label: string; error?: string }) {
  const errorId = useId()
  return (
    <div className={styles.field}>
      <label>
        {label}
        <input
          className={styles.control}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...input}
        />
      </label>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
