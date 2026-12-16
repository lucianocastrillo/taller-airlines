import { useId, useRef, type MouseEvent, type ReactNode } from 'react'
import { Icon } from './Icon.tsx'
import styles from './ui.module.css'

// Closing before the element leaves the page gives the focus back to whatever opened the dialog.
export function showModal(dialog: HTMLDialogElement | null) {
  dialog!.showModal()
  return () => dialog!.close()
}

// The area around the dialog is part of it for the browser.
function isOutside({ target, currentTarget, clientX, clientY }: MouseEvent) {
  const { left, right, top, bottom } = currentTarget.getBoundingClientRect()
  return target === currentTarget && (clientX < left || clientX > right || clientY < top || clientY > bottom)
}

// Render it to open it; stop rendering it in onClose.
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId()
  const pressedOutside = useRef(false)
  return (
    <dialog
      ref={showModal}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // Both ends of the click: selecting text can end outside.
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event)
      }}
      onClick={(event) => {
        if (pressedOutside.current && isOutside(event)) onClose()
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
