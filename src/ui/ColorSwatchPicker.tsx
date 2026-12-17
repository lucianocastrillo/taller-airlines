import { useId, type CSSProperties } from 'react'
import { choiceName } from './choiceName.ts'
import { Icon } from './Icon.tsx'
import type { Ramp } from './palette.ts'
import styles from './ui.module.css'

type Props<Name extends string> = {
  label: string
  // One material of the palette, such as palette.skin, or a part of it.
  colors: Record<Name, Ramp>
  value: Name
  onChange: (color: Name) => void
}

export function ColorSwatchPicker<Name extends string>({ label, colors, value, onChange }: Props<Name>) {
  const group = useId()
  return (
    <fieldset className={styles.picker}>
      <legend>
        {label}: {choiceName(value)}
      </legend>
      {(Object.keys(colors) as Name[]).map((name) => {
        const { highlight, base, shadow } = colors[name]
        return (
          <label
            key={name}
            className={styles.swatch}
            style={{ background: base, '--light': highlight, '--dark': shadow } as CSSProperties}
          >
            <input
              type="radio"
              name={group}
              aria-label={choiceName(name)}
              checked={name === value}
              onChange={() => onChange(name)}
            />
            {name === value && (
              <span className={styles.swatchMark}>
                <Icon name="done" />
              </span>
            )}
          </label>
        )
      })}
    </fieldset>
  )
}
