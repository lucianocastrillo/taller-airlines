import { useId, type ReactNode } from 'react'
import styles from './ui.module.css'

export function Panel({ title, children }: { title: string; children?: ReactNode }) {
  const titleId = useId()
  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </section>
  )
}
