import { useState, type FormEvent } from 'react'
import { joinRoom } from '../../api/rooms.ts'
import { GameButton, TextField } from '../../components/index.ts'
import type { SessionResponse } from '../../types/room.ts'
import styles from './Lobby.module.css'

export type JoinRoomProps = {
  onSession: (session: SessionResponse) => void
}

export function JoinRoom({ onSession }: JoinRoomProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const session = await joinRoom(code.trim().toUpperCase(), name.trim())
      onSession(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not enter with that code')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="join-title">
      <h2 id="join-title">Enter with a code</h2>
      <p className={styles.lead}>Your name plus their four-character petal code.</p>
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
        />
        <TextField
          label="Petal code"
          name="join-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 4))}
          maxLength={4}
          required
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="K7MP"
          hint="Four characters"
        />
        {error ? <p className={styles.error}>{error}</p> : null}
        <GameButton
          type="submit"
          disabled={busy || !name.trim() || code.trim().length !== 4}
        >
          {busy ? 'Entering…' : 'Enter the orchard'}
        </GameButton>
      </form>
    </section>
  )
}
