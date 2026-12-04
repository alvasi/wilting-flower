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

function inviteUrl(code: string) {
  const url = new URL(window.location.href)
  url.searchParams.set('code', code)
  return url.toString()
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

  async function shareInvite() {
    const link = inviteUrl(room.code)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Wilting Flower',
          text: `Join my room with code ${room.code}`,
          url: link,
        })
        return
      } catch {
        /* fall through to clipboard */
      }
    }
    await navigator.clipboard?.writeText(link)
  }

  if (waitingForOpponent) {
    return (
      <section className={styles.board} data-screen="invite">
        <header className={styles.topBar}>
          <p className={styles.brandMark}>Wilting Flower</p>
          <GameButton variant="ghost" type="button" onClick={onLeave}>
            Leave
          </GameButton>
        </header>
        <div className={styles.split}>
          <aside className={styles.artCol}>
            <OrchardPlant wrongGuesses={0} animateMisses={false} />
            <p className={styles.artNote}>
              The plant stays in full bloom until they join.
            </p>
          </aside>
          <div className={styles.copyCol}>
            <p className={styles.eyebrow}>Room open · waiting</p>
            <h2 className={styles.display}>
              Share this code
              <br />
              with a friend.
            </h2>
            <RoomCodeDisplay
              code={room.code}
              onCopy={() => {
                void navigator.clipboard?.writeText(room.code)
              }}
              onShare={() => {
                void shareInvite()
              }}
            />
            <p className={styles.soft}>
              Hosted by {room.host.name} · Guest has not joined yet
            </p>
          </div>
        </div>
        {error ? <p className={styles.error}>{error}</p> : null}
      </section>
    )
  }

  if (roundOver) {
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

  if (isSetter && awaitingWord) {
    const letterCount = word.trim().length
    return (
      <section className={styles.board} data-screen="setter">
        <header className={styles.topBar}>
          <p className={styles.brandMark}>Wilting Flower</p>
          <p className={styles.soft}>
            Round {round?.number ?? 1} · You set the word
            {opponent ? ` · ${opponent} is waiting` : null}
          </p>
        </header>
        <div className={styles.split}>
          <div className={styles.copyCol}>
            <p className={styles.eyebrow}>Your turn · setting</p>
            <h2 className={styles.display}>
              Choose a secret word
              <br />
              {opponent ? `${opponent} cannot see.` : 'your friend cannot see.'}
            </h2>
            <p className={styles.lede}>
              Letters only. When you lock it in, guessing starts with six blooms
              on the plant.
            </p>
          </div>
          <div className={styles.formCol}>
            <form className={styles.form} onSubmit={onSubmitWord}>
              <TextField
                label="Secret word"
                name="secret-word"
                value={word}
                onChange={(e) => setWordInput(e.target.value.toUpperCase())}
                maxLength={32}
                hint={
                  letterCount
                    ? `${letterCount} letter${letterCount === 1 ? '' : 's'}`
                    : 'Letters only'
                }
                autoComplete="off"
                spellCheck={false}
                required
              />
              <GameButton type="submit" disabled={busy || !word.trim()}>
                Lock in word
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
              {wrong === 1
                ? 'One bloom has fallen'
                : `${wrong} blooms have fallen`}
            </p>
          ) : null}
        </aside>

        <div className={styles.playCol}>
          <div>
            <p className={styles.eyebrow}>
              {isGuesser
                ? idleWaiting
                  ? `Waiting for ${opponent ?? 'friend'}`
                  : 'Your turn · guessing'
                : idleWaiting
                  ? `Waiting for ${opponent ?? 'friend'}`
                  : 'You set the word'}
            </p>
            <h2 className={styles.displaySm}>
              {isGuesser && guessing ? (
                <>
                  Pick a letter.
                  <br />
                  A miss costs a bloom.
                </>
              ) : idleWaiting ? (
                `Waiting for ${opponent}…`
              ) : (
                'Round in progress'
              )}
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
