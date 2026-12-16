import { useState } from 'react'
import type { Facing } from '../../avatar/avatar.ts'
import { AvatarCanvas } from '../../avatar/AvatarCanvas.tsx'
import { wardrobe } from '../../avatar/wardrobe.ts'
import type { Avatar } from '../../data/talents.ts'
import { Button } from '../../ui/Button.tsx'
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

export function randomLook() {
  return Object.fromEntries(
    Object.entries(wardrobe).map(([slot, options]) => {
      const ids = Object.keys(options)
      return [slot, ids[Math.floor(Math.random() * ids.length)]]
    }),
  ) as Avatar
}

export function AvatarCreator({ look, onChange }: { look: Avatar; onChange: (look: Avatar) => void }) {
  const [turns, setTurns] = useState(0)
  const { facing, name } = facings[turns % facings.length]

  const colors = (label: string, slot: 'skin' | 'hairColor') => (
    <ColorSwatchPicker
      label={label}
      colors={wardrobe[slot]}
      value={look[slot] as never}
      onChange={(id) => onChange({ ...look, [slot]: id })}
    />
  )
  const garments = (label: string, slot: 'hairStyle' | 'top' | 'bottom' | 'shoes' | 'accessory') => (
    <Dropdown label={label} value={look[slot]} onChange={(event) => onChange({ ...look, [slot]: event.target.value })}>
      {Object.keys(wardrobe[slot]).map((id) => (
        <option key={id}>{id}</option>
      ))}
    </Dropdown>
  )

  return (
    <div className={styles.creator}>
      <div className={styles.preview}>
        <div role="img" aria-label={`Your avatar, facing ${name}`}>
          <AvatarCanvas look={look} facing={facing} action="stand" scale={2} />
        </div>
        <div className={styles.actions}>
          <Button onClick={() => setTurns(turns + 1)}>Turn</Button>
          <Button onClick={() => onChange(randomLook())}>Random look</Button>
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
