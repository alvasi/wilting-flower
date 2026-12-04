/**
 * Labeled text input for name, room code, and secret word.
 */

import type { InputHTMLAttributes } from 'react'
import styles from './TextField.module.css'

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  /** Soft under-field note (constraints / validation), not a toast. */
  message?: string
  messageTone?: 'muted' | 'attention'
}

export function TextField({
  label,
  hint,
  message,
  messageTone = 'muted',
  id,
  className,
  ...rest
}: TextFieldProps) {
  const fieldId = id ?? rest.name ?? label.toLowerCase().replace(/\s+/g, '-')

  return (
    <label className={[styles.root, className].filter(Boolean).join(' ')} htmlFor={fieldId}>
      <span className={styles.label}>{label}</span>
      <input
        id={fieldId}
        className={styles.input}
        aria-invalid={messageTone === 'attention' ? true : undefined}
        aria-describedby={message ? `${fieldId}-message` : undefined}
        {...rest}
      />
      {hint ? <span className={styles.hint}>{hint}</span> : null}
      {message ? (
        <span
          id={`${fieldId}-message`}
          className={styles.message}
          data-tone={messageTone}
        >
          {message}
        </span>
      ) : null}
    </label>
  )
}
