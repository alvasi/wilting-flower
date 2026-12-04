/**
 * Displays the server masked_word (e.g. "_A__E") as spaced letter slots.
 * Words without spaces stay on one line; phrases may wrap only at spaces.
 */

import type { CSSProperties } from 'react'
import styles from './MaskedWord.module.css'

export type MaskedWordProps = {
  maskedWord: string | null
  className?: string
}

export function MaskedWord({ maskedWord, className }: MaskedWordProps) {
  if (!maskedWord) {
    return (
      <p className={[styles.empty, className].filter(Boolean).join(' ')}>
        Waiting for the secret word…
      </p>
    )
  }

  const words = maskedWord.split(' ')

  return (
    <p
      className={[styles.root, className].filter(Boolean).join(' ')}
      aria-label={`Word: ${maskedWord}`}
    >
      {words.map((word, wordIndex) => (
        <span key={`w-${wordIndex}`} className={styles.wordGroup}>
          {wordIndex > 0 ? (
            <span className={styles.space} aria-hidden="true" />
          ) : null}
          <span
            className={styles.word}
            style={{ '--letters': Math.max(word.length, 1) } as CSSProperties}
          >
            {word.split('').map((ch, i) => (
              <span
                key={`${ch}-${i}`}
                className={styles.slot}
                data-blank={ch === '_' ? 'true' : 'false'}
              >
                {ch === '_' ? '·' : ch}
              </span>
            ))}
          </span>
        </span>
      ))}
    </p>
  )
}
