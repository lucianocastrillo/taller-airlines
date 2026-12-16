import { Icon } from './Icon.tsx'
import styles from './ui.module.css'

export const statuses = {
  pending: { text: 'Pending', className: styles.pending },
  in_progress: { text: 'In progress', className: styles.inProgress },
  done: { text: 'Done', className: styles.done },
  blocked: { text: 'Blocked', className: styles.blocked },
}

export type Status = keyof typeof statuses

export function StatusBadge({ status, iconOnly }: { status: Status; iconOnly?: boolean }) {
  const { text, className } = statuses[status]
  return (
    <span className={`${styles.badge} ${className}`}>
      <Icon name={status} />
      {!iconOnly && text}
    </span>
  )
}
