/**
 * Single custom letter key. Visual chrome lives in CSS so art can restyle
 * the key face later without changing game logic.
 */

import styles from './LetterKeyboard.module.css'

export type LetterKeyProps = {
  letter: string
  used?: boolean
  disabled?: boolean
  /** View-only board: no presses, but unused keys keep full contrast. */
  readOnly?: boolean
  onPress?: (letter: string) => void
}

export function LetterKey({
  letter,
  used = false,
  disabled = false,
  readOnly = false,
  onPress,
}: LetterKeyProps) {
  const label = letter.toUpperCase()
  const isDisabled = used || disabled || readOnly

  return (
    <button
      type="button"
      className={styles.key}
      data-used={used ? 'true' : 'false'}
      data-readonly={readOnly ? 'true' : 'false'}
      aria-label={
        used
          ? `${label}, already guessed`
          : readOnly
            ? label
            : `Guess ${label}`
      }
      disabled={isDisabled}
      onClick={() => {
        if (readOnly || used || disabled) return
        onPress?.(label)
      }}
    >
      <span className={styles.keyFace}>{label}</span>
    </button>
  )
}
