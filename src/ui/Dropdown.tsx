import type { ComponentProps } from 'react'
import styles from './ui.module.css'

// Takes <option> elements as children, like a native select.
export function Dropdown({ label, ...select }: ComponentProps<'select'> & { label: string }) {
  return (
    <div className={styles.field}>
      <label>
        {label}
        <select className={`${styles.control} ${styles.select}`} {...select} />
      </label>
    </div>
  )
}
