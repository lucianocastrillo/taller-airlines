import { useState } from 'react'
import { Button } from './Button.tsx'
import { ColorSwatchPicker } from './ColorSwatchPicker.tsx'
import { Dialog } from './Dialog.tsx'
import { Dropdown } from './Dropdown.tsx'
import { dropShadow, logoCoral, outline, palette, ui } from './palette.ts'
import { Panel } from './Panel.tsx'
import { ProgressBar } from './ProgressBar.tsx'
import { StatusBadge } from './StatusBadge.tsx'
import { TextField } from './TextField.tsx'
import styles from './page.module.css'
import pieces from './PiecesScreen.module.css'

const seats = (
  <>
    <option>Window</option>
    <option>Middle</option>
    <option>Aisle</option>
  </>
)

function Tones({ name, colors }: { name: string; colors: string[] }) {
  return (
    <li>
      <div className={pieces.tones}>
        {colors.map((color) => (
          <span key={color} style={{ background: color }} />
        ))}
      </div>
      {name}
    </li>
  )
}

export function PiecesScreen() {
  const [color, setColor] = useState<keyof typeof palette.clothes>('coral')
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <main className={styles.page}>
      <h1>Shared pieces</h1>

      <Panel title="Button">
        <div className={styles.row}>
          <Button>Default</Button>
          <Button data-show="hover">Hover</Button>
          <Button data-show="pressed">Pressed</Button>
          <Button data-show="focus">Focus</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Panel>

      <Panel title="Panel">
        <p>A titled surface for text, forms and tables. This page is made of panels.</p>
      </Panel>

      <Panel title="Dialog">
        <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
        {dialogOpen && (
          <Dialog title="Cabin notice" onClose={() => setDialogOpen(false)}>
            <p>Close it with the X, the button below or the Escape key.</p>
            <Button onClick={() => setDialogOpen(false)}>Got it</Button>
          </Dialog>
        )}
      </Panel>

      <Panel title="Text field">
        <TextField label="Empty" placeholder="Your name" />
        <TextField label="Filled" defaultValue="Robin" />
        <TextField label="Focus" data-show="focus" defaultValue="Robin" />
        <TextField label="Error" error="Enter your name to board." />
        <TextField label="Disabled" disabled defaultValue="Robin" />
      </Panel>

      <Panel title="Dropdown">
        <Dropdown label="Default">{seats}</Dropdown>
        <Dropdown label="Focus" data-show="focus">
          {seats}
        </Dropdown>
        <Dropdown label="Disabled" disabled>
          {seats}
        </Dropdown>
      </Panel>

      <Panel title="Color swatch picker">
        <ColorSwatchPicker
          label="Jacket"
          colors={palette.clothes}
          value={color}
          onChange={setColor}
        />
      </Panel>

      <Panel title="Progress bar">
        <ProgressBar label="Empty" value={0} max={8} />
        <ProgressBar label="Under way" value={3} max={8} />
        <ProgressBar label="Full" value={8} max={8} />
      </Panel>

      <Panel title="Status badge">
        <div className={styles.row}>
          <StatusBadge status="pending" />
          <StatusBadge status="in_progress" />
          <StatusBadge status="done" />
          <StatusBadge status="blocked" />
        </div>
      </Panel>

      <Panel title="Palette">
        <p>Each ramp goes from highlight to base to shadow.</p>
        <section>
          <h3>shared</h3>
          <ul className={pieces.ramps}>
            <Tones name="outline" colors={[outline]} />
            <Tones name="drop shadow" colors={[dropShadow]} />
            <Tones name="logo coral" colors={[logoCoral]} />
          </ul>
        </section>
        <section>
          <h3>ui</h3>
          <ul className={pieces.ramps}>
            {Object.entries(ui).map(([name, color]) => (
              <Tones key={name} name={name} colors={[color]} />
            ))}
          </ul>
        </section>
        {Object.entries(palette).map(([material, ramps]) => (
          <section key={material}>
            <h3>{material}</h3>
            <ul className={pieces.ramps}>
              {Object.entries(ramps).map(([name, { highlight, base, shadow }]) => (
                <Tones key={name} name={name} colors={[highlight, base, shadow]} />
              ))}
            </ul>
          </section>
        ))}
      </Panel>
    </main>
  )
}
