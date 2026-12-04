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
      setError(err instanceof Error ? err.message : 'Could not host a room')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="create-title">
      <h2 id="create-title">Host a room</h2>
      <p className={styles.lead}>Pick a name. You’ll get a four-character code to share.</p>
      <form className={styles.form} onSubmit={onSubmit}>
        <TextField
          label="Your name"
          name="create-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={32}
          required
          autoComplete="nickname"
          placeholder="Maya"
        />
        {error ? <p className={styles.error}>{error}</p> : null}
        <GameButton type="submit" disabled={busy || !name.trim()}>
          {busy ? 'Hosting…' : 'Host a room'}
        </GameButton>
      </form>
    </section>
  )
}
