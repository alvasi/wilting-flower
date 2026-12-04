import { useEffect, useState, type FormEvent } from 'react'
import {
  getRoom,
  guessLetter,
  setWord,
  startNextRound,
} from '../../api/rooms.ts'
import {
  GameButton,
  LetterKeyboard,
  MaskedWord,
  OrchardPlant,
  OrientationBar,
  RoomCodeDisplay,
  ScoreBoard,
  TextField,
} from '../../components/index.ts'
import type { RoomState } from '../../types/room.ts'
import styles from './Room.module.css'

const POLL_MS = 1000

export type RoomProps = {
  code: string
  playerId: string
  onLeave: () => void
}

export function Room({ code, playerId, onLeave }: RoomProps) {
  const [room, setRoom] = useState<RoomState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [word, setWordInput] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function refresh() {
      try {
        const next = await getRoom(code, playerId)
        if (!cancelled) {
          setRoom(next)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load room')
        }
      }
    }

    void refresh()
    const id = window.setInterval(() => {
      void refresh()
    }, POLL_MS)

    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [code, playerId])

  async function run(action: () => Promise<RoomState>) {
    setBusy(true)
    setError(null)
    try {
      const next = await action()
      setRoom(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Move failed')
    } finally {
      setBusy(false)
    }
  }

  if (!room) {
    return (
      <section className={styles.root}>
        <p>Loading room…</p>
        {error ? <p className={styles.error}>{error}</p> : null}
        <GameButton variant="ghost" type="button" onClick={onLeave}>
          Leave
        </GameButton>
      </section>
    )
  }

  const round = room.current_round
  const opponent =
    room.you_are === 'host' ? room.guest?.name : room.host.name
  const waitingForOpponent = room.status === 'waiting'
  const phase = round?.phase
  const isSetter = room.your_role === 'setter'
  const isGuesser = room.your_role === 'guesser'
  const awaitingWord = phase === 'awaiting_word'
  const guessing = phase === 'guessing'
  const roundOver = phase === 'guesser_won' || phase === 'setter_won'
  const idleWaiting =
    !waitingForOpponent &&
    ((isSetter && guessing) || (isGuesser && awaitingWord))

  const players = [
    {
      name: room.host.name,
      wins: room.host.wins,
      seat: 'host' as const,
      active: room.you_are === 'host',
    },
    room.guest
      ? {
          name: room.guest.name,
          wins: room.guest.wins,
          seat: 'guest' as const,
          active: room.you_are === 'guest',
        }
      : {
          name: '',
          wins: 0,
          seat: 'guest' as const,
          empty: true,
        },
  ]

  function onSubmitWord(event: FormEvent) {
    event.preventDefault()
    const next = word.trim()
    if (!next) return
    void run(async () => {
      const state = await setWord(code, playerId, next)
      setWordInput('')
      return state
    })
  }

  return (
    <section className={styles.root} data-waiting={waitingForOpponent ? 'true' : 'false'}>
      <header className={styles.header}>
        <div>
          <p className={styles.meta}>
            {waitingForOpponent
              ? 'Wilting Flower'
              : `Round ${round?.number ?? 1}`}
          </p>
          <h2>{waitingForOpponent ? 'Invite a friend' : 'Play'}</h2>
        </div>
        <GameButton variant="ghost" type="button" onClick={onLeave}>
          Leave
        </GameButton>
      </header>

      {waitingForOpponent ? (
        <div className={styles.waitingShare}>
          <div className={styles.waitingPlant} aria-hidden>
            <OrchardPlant wrongGuesses={0} animateMisses={false} />
          </div>
          <RoomCodeDisplay
            code={room.code}
            onCopy={() => {
              void navigator.clipboard?.writeText(room.code)
            }}
          />
          <ScoreBoard players={players} showWins={false} />
        </div>
      ) : (
        <>
          {room.your_role && opponent ? (
            <OrientationBar
              role={room.your_role}
              opponentName={opponent}
              waiting={Boolean(idleWaiting)}
            />
          ) : null}

          <ScoreBoard players={players} showWins />

          {round ? (
            <div className={styles.plantWrap}>
              <OrchardPlant
                wrongGuesses={round.wrong_guesses}
                maxWrong={round.max_wrong_guesses}
              />
            </div>
          ) : null}

          {round ? <MaskedWord maskedWord={round.masked_word} /> : null}

          {isSetter && awaitingWord ? (
            <form className={styles.form} onSubmit={onSubmitWord}>
              <TextField
                label="Secret word"
                name="secret-word"
                value={word}
                onChange={(e) => setWordInput(e.target.value.toUpperCase())}
                maxLength={32}
                hint="Letters only — your opponent will not see this"
                autoComplete="off"
                spellCheck={false}
                required
              />
              <GameButton type="submit" disabled={busy || !word.trim()}>
                Lock in word
              </GameButton>
            </form>
          ) : null}

          {isGuesser && guessing ? (
            <LetterKeyboard
              guessedLetters={round?.guessed_letters ?? []}
              disabled={busy}
              onGuess={(letter) => {
                void run(() => guessLetter(code, playerId, letter))
              }}
            />
          ) : null}

          {idleWaiting && opponent ? (
            <p className={styles.waiting}>Waiting for {opponent}…</p>
          ) : null}

          {roundOver ? (
            <div className={styles.result}>
              <p>
                {phase === 'guesser_won'
                  ? 'The guesser got the word.'
                  : 'The plant wilted — setter wins the round.'}
              </p>
              <GameButton
                type="button"
                disabled={busy}
                onClick={() => {
                  void run(() => startNextRound(code, playerId))
                }}
              >
                Next round
              </GameButton>
            </div>
          ) : null}
        </>
      )}

      {error ? <p className={styles.error}>{error}</p> : null}
    </section>
  )
}
