/**
 * Host / guest win counters shown during play and round end.
 */

import styles from './ScoreBoard.module.css'

export type ScoreEntry = {
  name: string
  wins: number
  seat: 'host' | 'guest'
  active?: boolean
}

export type ScoreBoardProps = {
  players: readonly ScoreEntry[]
  className?: string
}

export function ScoreBoard({ players, className }: ScoreBoardProps) {
  return (
    <ul className={[styles.root, className].filter(Boolean).join(' ')} aria-label="Score">
      {players.map((player) => (
        <li
          key={player.seat}
          className={styles.row}
          data-active={player.active ? 'true' : 'false'}
        >
          <span className={styles.name}>
            {player.name}
            <span className={styles.seat}>{player.seat}</span>
          </span>
          <span className={styles.wins}>{player.wins}</span>
        </li>
      ))}
    </ul>
  )
}
