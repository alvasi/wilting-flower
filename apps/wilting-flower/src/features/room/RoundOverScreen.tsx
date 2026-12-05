import { startNextRound } from '../../api/rooms.ts'
import { BloomMeter, GameButton, OrchardPlant } from '../../components/index.ts'
import type { RoomState } from '../../types/room.ts'
import styles from './Room.module.css'

export type RoundOverScreenProps = {
  room: RoomState
  code: string
  playerId: string
  busy: boolean
  error: string | null
  onLeave: () => void
  run: (action: () => Promise<RoomState>) => Promise<void>
}

export function RoundOverScreen({
  room,
  code,
  playerId,
  busy,
  error,
  onLeave,
  run,
}: RoundOverScreenProps) {
  const round = room.current_round
  const phase = round?.phase
  const maxWrong = round?.max_wrong_guesses ?? 6
  const wrong = round?.wrong_guesses ?? 0
  const bloomsLeft = Math.max(maxWrong - wrong, 0)
  const scoreLine = `${room.host.name} ${room.host.wins} · ${
    room.guest ? `${room.guest.name} ${room.guest.wins}` : 'guest —'
  }`
  const revealedWord =
    round?.masked_word && !round.masked_word.includes('_')
      ? round.masked_word
      : null
  const wilted = phase === 'setter_won'
  const wordLine = revealedWord
    ? `Word was ${revealedWord} · ${scoreLine}`
    : scoreLine

  return (
    <section className={styles.board} data-screen="end">
      <div className={styles.split}>
        <aside className={styles.artCol}>
          <OrchardPlant
            wrongGuesses={wrong}
            maxWrong={maxWrong}
            animateMisses={false}
          />
          <BloomMeter bloomsLeft={bloomsLeft} />
        </aside>
        <div className={`${styles.copyCol} ${styles.copyColEnd}`}>
          <p className={styles.brandMark}>Wilting Flower</p>
          <div>
            <p className={styles.eyebrow}>Round over</p>
            <h2 className={styles.display}>
              {wilted ? (
                <>
                  The flower wilted.
                  <br />
                  The word stayed hidden.
                </>
              ) : (
                <>
                  The word was found.
                  <br />
                  The plant still stands.
                </>
              )}
            </h2>
            <p className={styles.soft} style={{ marginTop: '0.75rem' }}>
              {wordLine}
            </p>
          </div>
          <div className={styles.actions}>
            <GameButton
              type="button"
              disabled={busy}
              onClick={() => {
                void run(() => startNextRound(code, playerId))
              }}
            >
              Next round
            </GameButton>
            <GameButton variant="secondary" type="button" onClick={onLeave}>
              Leave room
            </GameButton>
          </div>
        </div>
      </div>
      {error ? <p className={styles.error}>{error}</p> : null}
    </section>
  )
}
