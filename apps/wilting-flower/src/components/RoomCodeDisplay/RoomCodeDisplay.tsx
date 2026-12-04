/**
 * Oversized shareable room code with copy / share actions.
 */

import { useEffect, useState } from 'react'
import { GameButton } from '../GameButton/GameButton.tsx'
import styles from './RoomCodeDisplay.module.css'

export type RoomCodeDisplayProps = {
  code: string
  onCopy?: () => void
  onShare?: () => void
  className?: string
}

export function RoomCodeDisplay({
  code,
  onCopy,
  onShare,
  className,
}: RoomCodeDisplayProps) {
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

  if (!onCopy && !onShare) {
    return (
      <div className={[styles.root, className].filter(Boolean).join(' ')}>
        <p className={styles.code} aria-live="polite">
          {code}
        </p>
      </div>
    )
  }

  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      <p className={styles.code} aria-live="polite">
        {code}
      </p>
      <div className={styles.actions}>
        {onCopy ? (
          <GameButton variant="primary" type="button" onClick={handleCopy}>
            {copied ? 'Copied' : 'Copy code'}
          </GameButton>
        ) : null}
        {onShare ? (
          <GameButton variant="secondary" type="button" onClick={onShare}>
            Share link
          </GameButton>
        ) : null}
      </div>
    </div>
  )
}
