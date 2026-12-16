import { useState } from 'react'
import { Dropdown } from '../ui/Dropdown.tsx'
import { Panel } from '../ui/Panel.tsx'
import page from '../ui/page.module.css'
import { defaultLook, type Action, type AvatarLook, type Facing } from './avatar.ts'
import { AvatarCanvas } from './AvatarCanvas.tsx'
import styles from './AvatarsScreen.module.css'
import { wardrobe } from './wardrobe.ts'

const facings: Facing[] = ['SE', 'SW', 'NE', 'NW']

const choices = Object.entries(wardrobe).map(([slot, options]) => ({
  slot,
  looks: Object.keys(options).map((id) => ({ id, look: { ...defaultLook, [slot]: id } as AvatarLook })),
}))

// Each slot advances at its own pace, so the choices meet in many different ways.
const mix = Array.from({ length: 30 }, (_, i) =>
  Object.fromEntries(
    Object.entries(wardrobe).map(([slot, options], pace) => {
      const ids = Object.keys(options)
      return [slot, ids[(i + Math.floor((i * pace) / ids.length)) % ids.length]]
    }),
  ) as AvatarLook,
)

function Figure({ look, action }: { look: AvatarLook; action: Action }) {
  return facings.map((facing) => <AvatarCanvas key={facing} look={look} facing={facing} action={action} scale={1} />)
}

export function AvatarsScreen() {
  const [action, setAction] = useState<Action>('stand')

  return (
    <main className={page.page}>
      <h1>Avatars</h1>
      <Dropdown label="Action" value={action} onChange={(event) => setAction(event.target.value as Action)}>
        <option value="stand">Standing</option>
        <option value="walk">Walking</option>
      </Dropdown>

      <Panel title="Larger, as in a panel">
        <div className={page.row}>
          {facings.map((facing) => (
            <AvatarCanvas key={facing} look={defaultLook} facing={facing} action={action} scale={3} />
          ))}
        </div>
      </Panel>

      {choices.map(({ slot, looks }) => (
        <Panel key={slot} title={slot}>
          <ul className={styles.figures}>
            {looks.map(({ id, look }) => (
              <li key={id}>
                <Figure look={look} action={action} />
                <div>{id}</div>
              </li>
            ))}
          </ul>
        </Panel>
      ))}

      <Panel title="Mix">
        <ul className={styles.figures}>
          {mix.map((look, i) => (
            <li key={i}>
              <Figure look={look} action={action} />
            </li>
          ))}
        </ul>
      </Panel>
    </main>
  )
}
