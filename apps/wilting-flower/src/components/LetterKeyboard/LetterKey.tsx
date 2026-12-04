/**
 * Single custom letter key. Visual chrome lives in CSS so art can restyle
 * the key face later without changing game logic.
 */

import styles from './LetterKeyboard.module.css'

export type LetterKeyProps = {
  letter: string
  used?: boolean
  disabled?: boolean
  onPress?: (letter: string) => void
}

export function LetterKey({ letter, used = false, disabled = false, onPress }: LetterKeyProps) {
  const label = letter.toUpperCase()
  const isDisabled = used || disabled

  return (
    <button
      type="button"
      className={styles.key}
      data-used={used ? 'true' : 'false'}
      aria-label={used ? `${label}, already guessed` : `Guess ${label}`}
      disabled={isDisabled}
      onClick={() => onPress?.(label)}
    >
      <span className={styles.keyFace}>{label}</span>
    </button>
  )
}
