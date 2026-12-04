/**
 * Oversized shareable room code with optional copy action.
 */

import { GameButton } from '../GameButton/GameButton.tsx'
import styles from './RoomCodeDisplay.module.css'

export type RoomCodeDisplayProps = {
  code: string
  onCopy?: () => void
  className?: string
}

export function RoomCodeDisplay({ code, onCopy, className }: RoomCodeDisplayProps) {
  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      <p className={styles.eyebrow}>Room code</p>
      <p className={styles.code} aria-live="polite">
        {code}
      </p>
      {onCopy ? (
        <GameButton variant="secondary" type="button" onClick={onCopy}>
          Copy code
        </GameButton>
      ) : null}
    </div>
  )
}
