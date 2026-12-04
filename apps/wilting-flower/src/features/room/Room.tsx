import { useEffect, useState, type FormEvent } from 'react'
import {
  getRoom,
  guessLetter,
  setWord,
  startNextRound,
} from '../../api/rooms.ts'
import {
  BloomMeter,
  GameButton,
  LetterKeyboard,
  MaskedWord,
  OrchardPlant,
  RoomCodeDisplay,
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
        <p>Loading orchard…</p>
        {error ? <p className={styles.error}>{error}</p> : null}
        <GameButton variant="ghost" type="button" onClick={onLeave}>
          Leave orchard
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

  const maxWrong = round?.max_wrong_guesses ?? 6
  const wrong = round?.wrong_guesses ?? 0
  const bloomsLeft = Math.max(maxWrong - wrong, 0)
  const scoreLine = `${room.host.name} ${room.host.wins} · ${
    room.guest ? `${room.guest.name} ${room.guest.wins}` : 'guest —'
  }`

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

  if (waitingForOpponent) {
    return (
      <section className={styles.board} data-screen="invite">
        <header className={styles.topBar}>
          <p className={styles.brandMark}>Wilting Flower</p>
          <GameButton variant="ghost" type="button" onClick={onLeave}>
            Leave orchard
          </GameButton>
        </header>
        <div className={styles.split}>
          <aside className={styles.artCol}>
            <OrchardPlant wrongGuesses={0} animateMisses={false} />
            <p className={styles.artNote}>
              The plant waits full bloom until your friend arrives.
            </p>
          </aside>
          <div className={styles.copyCol}>
            <p className={styles.eyebrow}>Bloom open · waiting on a friend</p>
            <h2 className={styles.display}>
              Share this petal code.
              <br />
              The round roots when they join.
            </h2>
            <RoomCodeDisplay
              code={room.code}
              onCopy={() => {
                void navigator.clipboard?.writeText(room.code)
              }}
            />
            <p className={styles.soft}>
              {room.host.name} tends the orchard · Guest bud still closed
            </p>
          </div>
        </div>
        {error ? <p className={styles.error}>{error}</p> : null}
      </section>
    )
  }

  if (roundOver) {
    const wilted = phase === 'setter_won'
    return (
      <section className={styles.board} data-screen="end">
        <header className={styles.topBar}>
          <p className={styles.brandMark}>Wilting Flower</p>
          <p className={styles.soft}>
            Round {round?.number ?? 1} · {wilted ? 'petals spent' : 'orchard saved'}
          </p>
        </header>
        <div className={styles.split}>
          <aside className={styles.artCol}>
            <OrchardPlant
              wrongGuesses={wrong}
              maxWrong={maxWrong}
              animateMisses={false}
            />
            <BloomMeter bloomsLeft={bloomsLeft} />
          </aside>
          <div className={styles.copyCol}>
            <p className={styles.eyebrow}>
              {wilted ? 'The orchard wilted' : 'The orchard held'}
            </p>
            <h2 className={styles.display}>
              {wilted ? (
                <>
                  Every bloom fell.
                  <br />
                  The gardener wins.
                </>
              ) : (
                <>
                  The word was found.
                  <br />
                  The blooms remain.
                </>
              )}
            </h2>
            <p className={styles.soft}>{scoreLine}</p>
            <div className={styles.actions}>
              <GameButton
                type="button"
                disabled={busy}
                onClick={() => {
                  void run(() => startNextRound(code, playerId))
                }}
              >
                Replant next round
              </GameButton>
              <GameButton variant="secondary" type="button" onClick={onLeave}>
                Leave orchard
              </GameButton>
            </div>
          </div>
        </div>
        {error ? <p className={styles.error}>{error}</p> : null}
      </section>
    )
  }

  if (isSetter && awaitingWord) {
    return (
      <section className={styles.board} data-screen="setter">
        <header className={styles.topBar}>
          <p className={styles.brandMark}>Wilting Flower</p>
          <p className={styles.soft}>
            Round {round?.number ?? 1} · You plant the word
            {opponent ? ` · ${opponent} waits among the blooms` : null}
          </p>
          <GameButton variant="ghost" type="button" onClick={onLeave}>
            Leave
          </GameButton>
        </header>
        <div className={styles.split}>
          <div className={styles.copyCol}>
            <p className={styles.eyebrow}>You are the gardener</p>
            <h2 className={styles.display}>
              Plant a secret
              <br />
              in the orchard.
            </h2>
            <p className={styles.lede}>
              {opponent ?? 'Your friend'} never sees the word. When you lock it,
              six blooms open — and guessing begins.
            </p>
            <div className={styles.inlinePlant}>
              <OrchardPlant wrongGuesses={0} animateMisses={false} />
            </div>
          </div>
          <div className={styles.formCol}>
            <form className={styles.form} onSubmit={onSubmitWord}>
              <TextField
                label="Secret word · letters only"
                name="secret-word"
                value={word}
                onChange={(e) => setWordInput(e.target.value.toUpperCase())}
                maxLength={32}
                hint="Locked once you confirm · the plant stays full until the first miss"
                autoComplete="off"
                spellCheck={false}
                required
              />
              <GameButton type="submit" disabled={busy || !word.trim()}>
                Lock into the soil
              </GameButton>
            </form>
          </div>
        </div>
        {error ? <p className={styles.error}>{error}</p> : null}
      </section>
    )
  }

  return (
    <section className={styles.board} data-screen="play">
      <header className={styles.topBar}>
        <p className={styles.brandMark}>Wilting Flower</p>
        <div className={styles.topMeta}>
          {round ? <BloomMeter bloomsLeft={bloomsLeft} /> : null}
          <p className={styles.soft}>{scoreLine}</p>
          <GameButton variant="ghost" type="button" onClick={onLeave}>
            Leave
          </GameButton>
        </div>
      </header>

      <div className={styles.split}>
        <aside className={styles.artCol}>
          {round ? (
            <OrchardPlant wrongGuesses={wrong} maxWrong={maxWrong} />
          ) : null}
          {round && wrong > 0 ? (
            <p className={styles.artNote}>
              {wrong} petal{wrong === 1 ? '' : 's'} already fallen
            </p>
          ) : (
            <p className={styles.artNote}>Full bloom — tend carefully</p>
          )}
        </aside>

        <div className={styles.playCol}>
          <div>
            <p className={styles.eyebrow}>
              {isGuesser
                ? idleWaiting
                  ? `Waiting for ${opponent ?? 'friend'}`
                  : 'You are guessing · tend the blooms'
                : idleWaiting
                  ? `Waiting for ${opponent ?? 'friend'}`
                  : 'You set the word · watch the orchard'}
            </p>
            <h2 className={styles.displaySm}>
              {isGuesser && guessing
                ? 'Pick a letter before another flower drops'
                : idleWaiting
                  ? `Waiting for ${opponent}…`
                  : 'The orchard is live'}
            </h2>
          </div>

          {round ? <MaskedWord maskedWord={round.masked_word} /> : null}

          {isGuesser && guessing ? (
            <LetterKeyboard
              guessedLetters={round?.guessed_letters ?? []}
              disabled={busy}
              onGuess={(letter) => {
                void run(() => guessLetter(code, playerId, letter))
              }}
            />
          ) : null}
        </div>
      </div>

      {error ? <p className={styles.error}>{error}</p> : null}
    </section>
  )
}
