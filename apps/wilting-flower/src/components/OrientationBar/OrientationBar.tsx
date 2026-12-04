/**
 * Persistent “what should I do?” chrome for the room board.
 */

import type { Role } from '../../types/room.ts'
import styles from './OrientationBar.module.css'

export type OrientationBarProps = {
  role: Role
  opponentName: string
  waiting?: boolean
  className?: string
}

export function OrientationBar({
  role,
  opponentName,
  waiting = false,
  className,
}: OrientationBarProps) {
  const roleLabel = role === 'setter' ? 'You are setting' : 'You are guessing'
  const status = waiting
    ? `Waiting for ${opponentName}…`
    : role === 'setter'
      ? 'Enter a secret word'
      : 'Pick a letter'

  return (
    <div
      className={[styles.root, className].filter(Boolean).join(' ')}
      role="status"
      data-role={role}
      data-waiting={waiting ? 'true' : 'false'}
    >
      <span className={styles.role}>{roleLabel}</span>
      <span className={styles.status}>{status}</span>
    </div>
  )
}
