/**
 * Host / guest seats and win counters shown during play and waiting.
 */

import styles from './ScoreBoard.module.css'

export type ScoreEntry = {
  name: string
  wins: number
  seat: 'host' | 'guest'
  active?: boolean
  empty?: boolean
}

export type ScoreBoardProps = {
  players: readonly ScoreEntry[]
  /** When false, show an em dash instead of win counts (waiting room). */
  showWins?: boolean
  className?: string
}

export function ScoreBoard({ players, showWins = true, className }: ScoreBoardProps) {
  return (
    <ul className={[styles.root, className].filter(Boolean).join(' ')} aria-label="Players">
      {players.map((player) => (
        <li
          key={player.seat}
          className={styles.row}
          data-active={player.active ? 'true' : 'false'}
          data-empty={player.empty ? 'true' : 'false'}
        >
          <span className={styles.name}>
            {player.empty ? 'Waiting for a friend…' : player.name}
            <span className={styles.seat}>{player.seat}</span>
          </span>
          <span className={styles.wins} aria-hidden={showWins ? undefined : true}>
            {showWins ? player.wins : '—'}
          </span>
        </li>
      ))}
    </ul>
  )
}
