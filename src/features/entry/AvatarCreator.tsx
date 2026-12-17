import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import type { Facing } from '../../avatar/avatar.ts'
import { AvatarCanvas, CANVAS_SIZE, HEIGHT_ON_TILE } from '../../avatar/AvatarCanvas.tsx'
import { wardrobe } from '../../avatar/wardrobe.ts'
import type { Avatar } from '../../data/talents.ts'
import { Button } from '../../ui/Button.tsx'
import { choiceName } from '../../ui/choiceName.ts'
import { ColorSwatchPicker } from '../../ui/ColorSwatchPicker.tsx'
import { Dropdown } from '../../ui/Dropdown.tsx'
import styles from './AvatarCreator.module.css'

// In the order of a full turn.
const facings: { facing: Facing; name: string }[] = [
  { facing: 'SE', name: 'front right' },
  { facing: 'SW', name: 'front left' },
  { facing: 'NW', name: 'back left' },
  { facing: 'NE', name: 'back right' },
]

const TURN_MS = 2500
// After the visitor turns the avatar or changes it.
const WAIT_MS = 5000

// What has to be in view at the same time as the avatar, in CSS pixels: the title of the panel, its buttons and the first row of colors, whole.
const BESIDE = { width: 72, height: 205 }

function subscribeToSize(onChange: () => void) {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

// Three times the first version on a desktop. On a smaller screen, the largest that leaves an option in view.
function avatarScale() {
  const { clientWidth, clientHeight } = document.documentElement
  if (clientWidth >= 1024) return 6
  // From 40rem the options are beside the avatar, as in the CSS.
  const [width, height] = clientWidth < 640 ? [clientWidth - BESIDE.width, clientHeight - BESIDE.height] : [clientWidth / 3, clientHeight]
  // One art pixel is 2 CSS pixels.
  return Math.max(3, Math.min(6, Math.floor(width / CANVAS_SIZE.width / 2), Math.floor(height / HEIGHT_ON_TILE / 2)))
}

export function randomLook() {
  return Object.fromEntries(
    Object.entries(wardrobe).map(([slot, options]) => {
      const ids = Object.keys(options)
      return [slot, ids[Math.floor(Math.random() * ids.length)]]
    }),
  ) as Avatar
}

export function AvatarCreator({ look, onChange }: { look: Avatar; onChange: (look: Avatar) => void }) {
  const [{ turns, wait }, setTurn] = useState({ turns: 0, wait: TURN_MS })
  const { facing, name } = facings[turns % facings.length]
  const scale = useSyncExternalStore(subscribeToSize, avatarScale, () => 3)

  // Turns by itself. Screen frames stop while the tab is hidden, so the wait does too.
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let left = wait
    let lastFrame: number | undefined
    let request = requestAnimationFrame(function frame(now) {
      request = requestAnimationFrame(frame)
      if (!reducedMotion.matches) left -= Math.min(now - (lastFrame ?? now), 100)
      lastFrame = now
      if (left <= 0) setTurn({ turns: turns + 1, wait: TURN_MS })
    })
    return () => cancelAnimationFrame(request)
  }, [turns, wait, look])

  function change(changed: Avatar) {
    // From the back, on to the front, so the change can be seen.
    setTurn({ turns: facing.startsWith('N') ? Math.ceil(turns / facings.length) * facings.length : turns, wait: WAIT_MS })
    onChange(changed)
  }

  const colors = (label: string, slot: 'skin' | 'hairColor') => (
    <ColorSwatchPicker
      label={label}
      colors={wardrobe[slot]}
      value={look[slot] as never}
      onChange={(id) => change({ ...look, [slot]: id })}
    />
  )
  const garments = (label: string, slot: 'hairStyle' | 'top' | 'bottom' | 'shoes' | 'accessory') => (
    <Dropdown label={label} value={look[slot]} onChange={(event) => change({ ...look, [slot]: event.target.value })}>
      {Object.keys(wardrobe[slot]).map((id) => (
        <option key={id} value={id}>
          {choiceName(id)}
        </option>
      ))}
    </Dropdown>
  )

  return (
    <div className={styles.creator} style={{ '--avatar-scale': scale } as CSSProperties}>
      <div className={styles.preview}>
        <div role="img" aria-label={`Your avatar, facing ${name}`}>
          <AvatarCanvas look={look} facing={facing} action="stand" scale={scale} onTile />
        </div>
        <div className={styles.actions}>
          <Button onClick={() => setTurn({ turns: turns + 1, wait: WAIT_MS })}>Turn</Button>
          <Button onClick={() => change(randomLook())}>Random look</Button>
        </div>
      </div>
      <div className={styles.choices}>
        {colors('Skin', 'skin')}
        {garments('Hair style', 'hairStyle')}
        {colors('Hair color', 'hairColor')}
        {garments('Top', 'top')}
        {garments('Bottom', 'bottom')}
        {garments('Shoes', 'shoes')}
        {garments('Accessory', 'accessory')}
      </div>
    </div>
  )
}
