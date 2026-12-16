import { useId, type ReactNode } from 'react'
import { Icon } from './Icon.tsx'
import styles from './ui.module.css'

// Closing before the element leaves the page gives the focus back to whatever opened the dialog.
function showModal(dialog: HTMLDialogElement | null) {
  dialog!.showModal()
  return () => dialog!.close()
}

// Render it to open it; stop rendering it in onClose.
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId()
  return (
    <dialog
      ref={showModal}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className={styles.dialogContent}>
        <header className={styles.dialogHeader}>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={styles.button} aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
