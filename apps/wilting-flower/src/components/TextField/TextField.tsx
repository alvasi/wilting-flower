/**
 * Labeled text input for name, room code, and secret word.
 */

import type { InputHTMLAttributes } from 'react'
import styles from './TextField.module.css'

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
}

export function TextField({ label, hint, id, className, ...rest }: TextFieldProps) {
  const fieldId = id ?? rest.name ?? label.toLowerCase().replace(/\s+/g, '-')

  return (
    <label className={[styles.root, className].filter(Boolean).join(' ')} htmlFor={fieldId}>
      <span className={styles.label}>{label}</span>
      <input id={fieldId} className={styles.input} {...rest} />
      {hint ? <span className={styles.hint}>{hint}</span> : null}
    </label>
  )
}
