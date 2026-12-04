/**
 * Oversized shareable petal code with optional copy action.
 */

import { useEffect, useState } from 'react'
import { GameButton } from '../GameButton/GameButton.tsx'
import styles from './RoomCodeDisplay.module.css'

export type RoomCodeDisplayProps = {
  code: string
  onCopy?: () => void
  className?: string
}

export function RoomCodeDisplay({ code, onCopy, className }: RoomCodeDisplayProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(id)
  }, [copied])

  function handleCopy() {
    onCopy?.()
    setCopied(true)
  }

  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      <p className={styles.code} aria-live="polite">
        {code}
      </p>
      {onCopy ? (
        <div className={styles.actions}>
          <GameButton variant="primary" type="button" onClick={handleCopy}>
            {copied ? 'Copied' : 'Copy petal code'}
          </GameButton>
        </div>
      ) : null}
    </div>
  )
}
