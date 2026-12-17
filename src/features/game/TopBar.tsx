import { useState, useSyncExternalStore } from 'react'
import { getOnline, subscribe } from '../../live/live.ts'
import { Button } from '../../ui/Button.tsx'
import { Dialog } from '../../ui/Dialog.tsx'
import { BoardingPass, useBoardingPass } from '../boarding-pass/BoardingPass.tsx'
import styles from './TopBar.module.css'

// The compact boarding pass, which opens the full one, the way back to the entry, and how many people are online.
export function TopBar() {
  const { talent, stampsText, progressText, flightText } = useBoardingPass()
  const [open, setOpen] = useState(false)
  const online = useSyncExternalStore(subscribe, getOnline, getOnline)
  return (
    <div>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span className={styles.compact}>
          <span>Boarding pass</span> <span className={styles.name}>{talent.name}</span> <span>{stampsText}</span> <span>{progressText}</span> <span>{flightText}</span>
        </span>
      </Button>
      <Button onClick={() => (window.location.hash = '#/entry')}>Switch profile or role</Button>
      {online && <p className={styles.online}>{online.length} online</p>}
      {open && (
        <Dialog title="Your flight" onClose={() => setOpen(false)}>
          <BoardingPass />
        </Dialog>
      )}
    </div>
  )
}
