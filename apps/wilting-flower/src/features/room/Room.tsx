import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  getRoom,
  guessLetter,
  requestHint,
  sendHint,
  setHintTyping,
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
const WORD_CONSTRAINTS = 'Letters and spaces only · up to 32 characters'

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

function setterName(room: RoomState): string {
  const id = room.current_round?.setter_id
  if (!id) return 'Friend'
  if (room.host.id === id) return room.host.name
  return room.guest?.name ?? 'Friend'
}

export function Room({ code, playerId, onLeave }: RoomProps) {
  const [room, setRoom] = useState<RoomState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [word, setWordInput] = useState('')
  const [wordNotice, setWordNotice] = useState(false)
  const [hintDraft, setHintDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const typingSent = useRef(false)
  const blurTimer = useRef<number | null>(null)
  const wordNoticeTimer = useRef<number | null>(null)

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
      if (blurTimer.current) window.clearTimeout(blurTimer.current)
      if (wordNoticeTimer.current) window.clearTimeout(wordNoticeTimer.current)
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

  const hintRequested = Boolean(round?.hint_requested)
  const hintTyping = Boolean(round?.hint_typing)
  const hintText = round?.hint_text ?? null
  const guessed = round?.guessed_letters ?? []

  function onSubmitWord(event: FormEvent) {
    event.preventDefault()
    const next = word.trim()
    if (!next) return
    setBusy(true)
    setError(null)
    void (async () => {
      try {
        const state = await setWord(code, playerId, next)
        setRoom(state)
        setWordInput('')
        setWordNotice(false)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not lock in that word'
        // Character / length rules stay under the field — not a page toast.
        if (/letter|space|character|32/i.test(message)) {
          setWordNotice(true)
        } else {
          setError(message)
        }
      } finally {
        setBusy(false)
      }
    })()
  }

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
    const letterCount = (word.match(/[A-Za-z]/g) ?? []).length
    const charCount = word.length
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
              When you lock it in, guessing starts with six blooms on the plant.
            </p>
          </div>
          <div className={styles.formCol}>
            <form className={styles.form} onSubmit={onSubmitWord}>
              <TextField
                label="Secret word"
                name="secret-word"
                value={word}
                onChange={(e) => {
                  const raw = e.target.value.toUpperCase()
                  const next = raw.replace(/[^A-Z\s]/g, '').slice(0, 32)
                  const rejected =
                    raw !== next || e.target.value.length > 32
                  if (rejected) {
                    setWordNotice(true)
                    if (wordNoticeTimer.current) {
                      window.clearTimeout(wordNoticeTimer.current)
                    }
                    wordNoticeTimer.current = window.setTimeout(() => {
                      setWordNotice(false)
                    }, 2400)
                  }
                  setWordInput(next)
                }}
                maxLength={32}
                hint={
                  letterCount
                    ? `${letterCount} letter${letterCount === 1 ? '' : 's'} · ${charCount}/32`
                    : undefined
                }
                message={WORD_CONSTRAINTS}
                messageTone={wordNotice ? 'attention' : 'muted'}
                autoComplete="off"
                spellCheck={false}
                required
              />
              <GameButton type="submit" disabled={busy || letterCount < 1}>
                Lock in word
              </GameButton>
            </form>
            {error ? <p className={styles.fieldNote}>{error}</p> : null}
          </div>
        </div>
      </section>
    )
  }

  const setterWatching = isSetter && guessing
  const guesserPlaying = isGuesser && guessing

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
