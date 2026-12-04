/**
 * Displays the server masked_word (e.g. "_A__E") as spaced letter slots.
 */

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

  const chars = maskedWord.split('')

  return (
    <p
      className={[styles.root, className].filter(Boolean).join(' ')}
      aria-label={`Word: ${maskedWord}`}
    >
      {chars.map((ch, i) =>
        ch === ' ' ? (
          <span
            key={`space-${i}`}
            className={styles.space}
            aria-hidden="true"
          />
        ) : (
          <span
            key={`${ch}-${i}`}
            className={styles.slot}
            data-blank={ch === '_' ? 'true' : 'false'}
          >
            {ch === '_' ? '·' : ch}
          </span>
        ),
      )}
    </p>
  )
}
