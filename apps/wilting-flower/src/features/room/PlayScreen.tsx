import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  guessLetter,
  requestHint,
  sendHint,
  setHintTyping,
} from '../../api/rooms.ts'
import {
  BloomMeter,
  GameButton,
  LetterKeyboard,
  MaskedWord,
  OrchardPlant,
  TextField,
} from '../../components/index.ts'
import type { RoomState } from '../../types/room.ts'
import { setterName } from './roomHelpers.ts'
import styles from './Room.module.css'

export type PlayScreenProps = {
  room: RoomState
  code: string
  playerId: string
  busy: boolean
  error: string | null
  onLeave: () => void
  run: (action: () => Promise<RoomState>) => Promise<void>
}

export function PlayScreen({
  room,
  code,
  playerId,
  busy,
  error,
  onLeave,
  run,
}: PlayScreenProps) {
  const [hintDraft, setHintDraft] = useState('')
  const typingSent = useRef(false)
  const blurTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (blurTimer.current) window.clearTimeout(blurTimer.current)
    }
  }, [])

  const round = room.current_round
  const opponent =
    room.you_are === 'host' ? room.guest?.name : room.host.name
  const waitingForOpponent = room.status === 'waiting'
  const phase = round?.phase
  const isSetter = room.your_role === 'setter'
  const isGuesser = room.your_role === 'guesser'
  const awaitingWord = phase === 'awaiting_word'
  const guessing = phase === 'guessing'
  const idleWaiting =
    !waitingForOpponent &&
    ((isSetter && guessing) || (isGuesser && awaitingWord))

  const maxWrong = round?.max_wrong_guesses ?? 6
  const wrong = round?.wrong_guesses ?? 0
  const bloomsLeft = Math.max(maxWrong - wrong, 0)
  const scoreLine = `${room.host.name} ${room.host.wins} · ${
    room.guest ? `${room.guest.name} ${room.guest.wins}` : 'guest —'
  }`

  const hintRequested = Boolean(round?.hint_requested)
  const hintTyping = Boolean(round?.hint_typing)
  const hintText = round?.hint_text ?? null
  const guessed = round?.guessed_letters ?? []

  const setterWatching = isSetter && guessing
  const guesserPlaying = isGuesser && guessing

  function onSubmitHint(event: FormEvent) {
    event.preventDefault()
    const next = hintDraft.trim()
    if (!next) return
    void run(async () => {
      const state = await sendHint(code, playerId, next)
      setHintDraft('')
      typingSent.current = false
      return state
    })
  }

  function onHintFocus() {
    if (blurTimer.current) {
      window.clearTimeout(blurTimer.current)
      blurTimer.current = null
    }
    if (typingSent.current) return
    typingSent.current = true
    void run(() => setHintTyping(code, playerId, true))
  }

  function onHintBlur() {
    blurTimer.current = window.setTimeout(() => {
      if (!typingSent.current) return
      typingSent.current = false
      void run(() => setHintTyping(code, playerId, false))
    }, 400)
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

        <div
          className={[
            styles.playCol,
            guesserPlaying ? styles.playColGuess : null,
            setterWatching ? styles.playColSet : null,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div className={styles.playIntro}>
            <p className={styles.eyebrow}>
              {guesserPlaying
                ? 'Your turn · guessing'
                : setterWatching
                  ? 'You set the word'
                  : idleWaiting
                    ? `Waiting for ${opponent ?? 'friend'}`
                    : 'Round in progress'}
            </p>
            <h2 className={styles.displaySm}>
              {guesserPlaying
                ? 'Pick a letter — a miss costs a bloom.'
                : setterWatching
                  ? `${opponent ?? 'Your friend'} is guessing.`
                  : idleWaiting
                    ? `Waiting for ${opponent}…`
                    : 'Round in progress'}
            </h2>
          </div>

          <div className={styles.playStack}>
            {round ? <MaskedWord maskedWord={round.masked_word} /> : null}

            {guesserPlaying ? (
              <div
                className={styles.hintBlock}
                data-state={
                  hintText
                    ? 'arrived'
                    : hintTyping
                      ? 'typing'
                      : hintRequested
                        ? 'waiting'
                        : 'idle'
                }
              >
                {hintText ? (
                  <>
                    <p className={styles.hintLabel}>Hint</p>
                    <p className={styles.hintQuote}>“{hintText}”</p>
                    <GameButton
                      variant="ghost"
                      type="button"
                      className={styles.hintAgain}
                      disabled={busy || hintRequested}
                      onClick={() => {
                        void run(() => requestHint(code, playerId))
                      }}
                    >
                      Ask again
                    </GameButton>
                  </>
                ) : hintTyping ? (
                  <p className={styles.typingLine} aria-live="polite">
                    {setterName(room)} is writing a hint
                    <span className={styles.dots} aria-hidden>
                      <i />
                      <i />
                      <i />
                    </span>
                  </p>
                ) : hintRequested ? (
                  <p className={styles.hintWaiting}>Asking for a hint…</p>
                ) : (
                  <GameButton
                    variant="secondary"
                    type="button"
                    className={styles.hintAsk}
                    disabled={busy}
                    onClick={() => {
                      void run(() => requestHint(code, playerId))
                    }}
                  >
                    Hint please
                  </GameButton>
                )}
              </div>
            ) : null}

            {guesserPlaying ? (
              <LetterKeyboard
                guessedLetters={guessed}
                disabled={busy}
                onGuess={(letter) => {
                  void run(() => guessLetter(code, playerId, letter))
                }}
              />
            ) : null}

            {setterWatching ? (
              <>
                {/* Tried sits above the A–Z board so max-desktop doesn't clip it. */}
                <div className={styles.triedRail}>
                  <p className={styles.eyebrow}>Tried</p>
                  {guessed.length > 0 ? (
                    <div className={styles.triedLetters}>
                      {guessed.map((letter) => {
                        const hit = Boolean(
                          round?.masked_word?.includes(letter),
                        )
                        return (
                          <span
                            key={letter}
                            className={styles.triedLetter}
                            data-hit={hit ? 'true' : 'false'}
                          >
                            {letter}
                          </span>
                        )
                      })}
                    </div>
                  ) : (
                    <p className={styles.triedEmpty}>No letters yet</p>
                  )}
                </div>
                <LetterKeyboard
                  className={styles.keyboardDesktop}
                  guessedLetters={guessed}
                  readOnly
                />
              </>
            ) : null}
          </div>

          {setterWatching ? (
            hintRequested ? (
              <form className={styles.hintForm} onSubmit={onSubmitHint}>
                <p className={styles.eyebrow} data-accent="true">
                  {`${opponent ?? 'Guesser'} asked for a hint`}
                </p>
                <div className={styles.hintCompose}>
                  <TextField
                    label="Your hint"
                    name="hint-text"
                    value={hintDraft}
                    onChange={(e) => setHintDraft(e.target.value)}
                    onFocus={onHintFocus}
                    onBlur={onHintBlur}
                    maxLength={80}
                    hint="Keep it short — no letters from the word if you can help it"
                    autoComplete="off"
                  />
                  <GameButton
                    type="submit"
                    disabled={busy || !hintDraft.trim()}
                  >
                    Send hint
                  </GameButton>
                </div>
              </form>
            ) : hintText ? (
              <div className={styles.hintForm}>
                <p className={styles.eyebrow}>Hint sent</p>
                <p className={styles.hintQuote}>“{hintText}”</p>
                <p className={styles.hintIdle}>
                  Composer stays closed until they ask again.
                </p>
              </div>
            ) : (
              <div className={styles.hintIdleBox} aria-live="polite">
                <p className={styles.eyebrow}>Hint</p>
                <p className={styles.hintIdle}>
                  Waiting for a request — you can’t send a hint until they ask.
                </p>
              </div>
            )
          ) : null}
        </div>
      </div>

      {error ? <p className={styles.error}>{error}</p> : null}
    </section>
  )
}
