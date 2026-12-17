import { useEffect } from 'react'
import { Dialog } from '../../ui/Dialog.tsx'

// What to do in the game, for who has just entered.
export function MissionCard({ onClose }: { onClose: () => void }) {
  // The button that led here is gone, so there is no focus to give back. In the game, the arrow keys walk right away.
  useEffect(() => () => document.querySelector<HTMLElement>('[role=application]')?.focus({ preventScroll: true }), [])
  return (
    <Dialog title="Collect your 5 stamps and take off" onClose={onClose}>
      <p>Meet the crew in each area to get your boarding pass stamped.</p>
    </Dialog>
  )
}
