/**
 * Custom A–Z guess pad. Used letters are disabled.
 * Layout is CSS-grid so key art can be swapped without changing props.
 */

import { LetterKey } from './LetterKey.tsx'
import styles from './LetterKeyboard.module.css'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export type LetterKeyboardProps = {
  guessedLetters?: readonly string[]
  disabled?: boolean
  onGuess?: (letter: string) => void
  className?: string
}

export function LetterKeyboard({
  guessedLetters = [],
  disabled = false,
  onGuess,
  className,
}: LetterKeyboardProps) {
  const used = new Set(guessedLetters.map((l) => l.toUpperCase()))

  return (
    <div
      className={[styles.keyboard, className].filter(Boolean).join(' ')}
      role="group"
      aria-label="Letter keyboard"
    >
      {LETTERS.map((letter) => (
        <LetterKey
          key={letter}
          letter={letter}
          used={used.has(letter)}
          disabled={disabled}
          onPress={onGuess}
        />
      ))}
    </div>
  )
}
