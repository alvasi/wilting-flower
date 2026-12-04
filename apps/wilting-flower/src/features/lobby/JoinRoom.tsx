import { useEffect, useState, type FormEvent } from 'react'
import { joinRoom } from '../../api/rooms.ts'
import { GameButton, TextField } from '../../components/index.ts'
import type { SessionResponse } from '../../types/room.ts'
import styles from './Lobby.module.css'

export type JoinRoomProps = {
  onSession: (session: SessionResponse) => void
  initialCode?: string
  codeLocked?: boolean
}

export function JoinRoom({
  onSession,
  initialCode = '',
  codeLocked = false,
}: JoinRoomProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState(initialCode.toUpperCase().slice(0, 4))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!initialCode) return
    setCode(initialCode.toUpperCase().slice(0, 4))
  }, [initialCode])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const session = await joinRoom(code.trim().toUpperCase(), name.trim())
      onSession(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join with that code')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="join-title">
      <h2 id="join-title">Join with a code</h2>
      <p className={styles.lead}>
        {codeLocked && code.length === 4
          ? `You’re joining room ${code}. Enter your name to continue.`
          : 'Your name plus their four-character room code.'}
      </p>
      <form className={styles.form} onSubmit={onSubmit}>
        <TextField
          label="Your name"
          name="join-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={32}
          required
          autoComplete="nickname"
          placeholder="Leo"
          autoFocus
        />
        <TextField
          label="Room code"
          name="join-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 4))}
          maxLength={4}
          required
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="K7MP"
          hint={codeLocked ? 'From your invite link' : 'Four characters'}
          readOnly={codeLocked}
        />
        {error ? <p className={styles.error}>{error}</p> : null}
        <GameButton
          type="submit"
          disabled={busy || !name.trim() || code.trim().length !== 4}
        >
          {busy ? 'Joining…' : 'Join room'}
        </GameButton>
      </form>
    </section>
  )
}
