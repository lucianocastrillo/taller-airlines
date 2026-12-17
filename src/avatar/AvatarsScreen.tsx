import { Fragment, useState } from 'react'
import { Button } from '../ui/Button.tsx'
import { choiceName } from '../ui/choiceName.ts'
import { Dropdown } from '../ui/Dropdown.tsx'
import { Panel } from '../ui/Panel.tsx'
import page from '../ui/page.module.css'
import { defaultLook, type Action, type AvatarLook, type Facing } from './avatar.ts'
import { AvatarCanvas } from './AvatarCanvas.tsx'
import styles from './AvatarsScreen.module.css'
import { uniforms } from './uniforms.ts'
import { wardrobe } from './wardrobe.ts'

const facings: Facing[] = ['SE', 'SW', 'NE', 'NW']

const choices = Object.entries({ ...wardrobe, uniform: uniforms }).map(([slot, options]) => ({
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

const crewMix = Object.keys(uniforms).flatMap((uniform) =>
  Object.keys(wardrobe.hairStyle).map((hairStyle) => ({ ...defaultLook, hairStyle, uniform }) as AvatarLook),
)

function Figure({ look, action }: { look: AvatarLook; action: Action }) {
  return facings.map((facing) => <AvatarCanvas key={facing} look={look} facing={facing} action={action} scale={1} />)
}

export function AvatarsScreen() {
  const [action, setAction] = useState<Action>('stand')
  const [plays, setPlays] = useState(0)

  return (
    <main className={page.page}>
      <h1>Avatars</h1>
      <Dropdown label="Action" value={action} onChange={(event) => setAction(event.target.value as Action)}>
        <option value="stand">Standing</option>
        <option value="walk">Walking</option>
        <option value="wave">Wave</option>
        <option value="dance">Dance</option>
        <option value="thumbs-up">Thumbs up</option>
      </Dropdown>
      <Button onClick={() => setPlays(plays + 1)}>Play again</Button>

      <Fragment key={plays}>
        <Panel title="Larger, as in a panel">
          <div className={page.row}>
            {facings.map((facing) => (
              <AvatarCanvas key={facing} look={defaultLook} facing={facing} action={action} scale={3} />
            ))}
          </div>
        </Panel>

        {choices.map(({ slot, looks }) => (
          <Panel key={slot} title={choiceName(slot)}>
            <ul className={styles.figures}>
              {looks.map(({ id, look }) => (
                <li key={id}>
                  <Figure look={look} action={action} />
                  <div>{choiceName(id)}</div>
                </li>
              ))}
            </ul>
          </Panel>
        ))}

        {Object.entries({ Mix: mix, 'Uniforms with every hair style': crewMix }).map(([title, looks]) => (
          <Panel key={title} title={title}>
            <ul className={styles.figures}>
              {looks.map((look, i) => (
                <li key={i}>
                  <Figure look={look} action={action} />
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </Fragment>
    </main>
  )
}
