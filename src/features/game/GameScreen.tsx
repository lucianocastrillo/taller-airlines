import { useEffect } from 'react'
import { World } from '../../engine/World.tsx'
import { connect } from '../../live/live.ts'
import { Takeoff } from '../takeoff/Takeoff.tsx'
import { BottomBar } from './BottomBar.tsx'
import { Dialogs } from './Dialogs.tsx'
import { SidePanel } from './SidePanel.tsx'
import { TopBar } from './TopBar.tsx'
import styles from './GameScreen.module.css'

// Only the layout. What goes in each place belongs in that place's own file.
export function GameScreen({ fromEntry }: { fromEntry: boolean }) {
  useEffect(connect, [])
  return (
    <main className={styles.game}>
      <div className={styles.top}>
        <TopBar />
        <Takeoff />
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
      <Dialogs fromEntry={fromEntry} />
    </main>
  )
}
