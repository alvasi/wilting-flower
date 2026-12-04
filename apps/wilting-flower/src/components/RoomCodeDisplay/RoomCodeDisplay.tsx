/**
 * Oversized shareable room code with optional copy action.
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
      <p className={styles.eyebrow}>Share this code</p>
      <p className={styles.code} aria-live="polite">
        {code}
      </p>
      <p className={styles.hint}>Send it to a friend — the round starts when they join.</p>
      {onCopy ? (
        <GameButton variant="primary" type="button" onClick={handleCopy}>
          {copied ? 'Copied!' : 'Copy code'}
        </GameButton>
      ) : null}
    </div>
  )
}
