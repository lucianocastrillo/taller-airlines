import { World } from '../../engine/World.tsx'
import { BoardingPass } from '../boarding-pass/BoardingPass.tsx'
import { BottomBar } from './BottomBar.tsx'
import { Dialogs } from './Dialogs.tsx'
import { SidePanel } from './SidePanel.tsx'
import styles from './GameScreen.module.css'

// Only the layout. What goes in each place belongs in that place's own file.
export function GameScreen() {
  return (
    <main className={styles.game}>
      <div className={styles.top}>
        <BoardingPass />
      </div>
      <div className={styles.world}>
        <World />
      </div>
      <div className={styles.side}>
        <SidePanel />
      </div>
      <div className={styles.bottom}>
        <BottomBar />
      </div>
      <Dialogs />
    </main>
  )
}
