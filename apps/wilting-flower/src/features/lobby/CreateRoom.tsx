import { useState, type FormEvent } from 'react'
import { createRoom } from '../../api/rooms.ts'
import { GameButton, TextField } from '../../components/index.ts'
import type { SessionResponse } from '../../types/room.ts'
import styles from './Lobby.module.css'

export type CreateRoomProps = {
  onSession: (session: SessionResponse) => void
}

export function CreateRoom({ onSession }: CreateRoomProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const session = await createRoom(name.trim())
      onSession(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create room')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={styles.panel}>
      <h2>Create a room</h2>
      <p className={styles.lead}>Open a session and share the code with a friend.</p>
      <form className={styles.form} onSubmit={onSubmit}>
        <TextField
          label="Display name"
          name="create-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={32}
          required
          autoComplete="nickname"
        />
        {error ? <p className={styles.error}>{error}</p> : null}
        <GameButton type="submit" disabled={busy || !name.trim()}>
          {busy ? 'Creating…' : 'Create room'}
        </GameButton>
      </form>
    </section>
  )
}
