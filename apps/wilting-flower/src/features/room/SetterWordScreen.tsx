import { useEffect, useRef, useState, type FormEvent } from 'react'
import { setWord } from '../../api/rooms.ts'
import { GameButton, TextField } from '../../components/index.ts'
import type { RoomState } from '../../types/room.ts'
import styles from './Room.module.css'

const WORD_CONSTRAINTS = 'Letters and spaces only · up to 32 characters'

export type SetterWordScreenProps = {
  room: RoomState
  code: string
  playerId: string
  busy: boolean
  error: string | null
  setBusy: (busy: boolean) => void
  setError: (error: string | null) => void
  setRoom: (room: RoomState) => void
}

export function SetterWordScreen({
  room,
  code,
  playerId,
  busy,
  error,
  setBusy,
  setError,
  setRoom,
}: SetterWordScreenProps) {
  const [word, setWordInput] = useState('')
  const [wordNotice, setWordNotice] = useState(false)
  const wordNoticeTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (wordNoticeTimer.current) window.clearTimeout(wordNoticeTimer.current)
    }
  }, [])

  const round = room.current_round
  const opponent =
    room.you_are === 'host' ? room.guest?.name : room.host.name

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
