'use client'

import { useEffect, useRef } from 'react'
import { shades } from './gold-alloy.fixture'
import styles from './guide.module.css'

const names = {
  champagne: 'Champagne Gold',
  vanilla: 'Vanilla Gold',
  white: 'White Gold',
  rose: 'Rose Gold',
}
const storageKey = 'material-guide-shade'

export default function ShadePicker({ label }: { label: string }) {
  const picker = useRef<HTMLFieldSetElement>(null)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey)
      const input = Array.from(picker.current?.querySelectorAll('input') ?? []).find(
        (option) => option.value === saved,
      )
      if (input) input.checked = true
    } catch {
      // Native radio controls remain usable when storage is unavailable.
    }
  }, [])
  return (
    <fieldset
      ref={picker}
      className={styles.shadePicker}
      onChange={(event) => {
        try {
          if (event.target instanceof HTMLInputElement) {
            sessionStorage.setItem(storageKey, event.target.value)
          }
        } catch {
          // Storage is optional.
        }
      }}
    >
      <legend>{label}</legend>
      <div className={styles.shadeOptions}>
        {shades.map((shade) => (
          <label key={shade} className={styles.shadeOption}>
            <input
              type="radio"
              name="gold-shade"
              value={shade}
              defaultChecked={shade === 'champagne'}
            />
            <span lang="en">{names[shade]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
