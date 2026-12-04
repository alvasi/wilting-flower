// Screen switch for the whole app.
// Create/join return SessionResponse; App keeps player_id + code and shows Room.

import { useState } from 'react'
import { OrchardPlant } from './components/index.ts'
import { CreateRoom } from './features/lobby/CreateRoom.tsx'
import { JoinRoom } from './features/lobby/JoinRoom.tsx'
import { Room } from './features/room/Room.tsx'
import { ComponentGallery } from './features/showcase/ComponentGallery.tsx'
import type { SessionResponse } from './types/room.ts'
import styles from './App.module.css'

type Session = {
  playerId: string
  code: string
}

type LobbyMode = 'create' | 'join'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [mode, setMode] = useState<LobbyMode>('create')

  function onSession(next: SessionResponse) {
    setSession({ playerId: next.player_id, code: next.room.code })
  }

  return (
    <div className={styles.shell}>
      {session ? (
        <Room
          code={session.code}
          playerId={session.playerId}
          onLeave={() => setSession(null)}
        />
      ) : (
        <>
          <header className={styles.hero}>
            <p className={styles.brand}>Wilting Flower</p>
            <div className={styles.plant} aria-hidden>
              <OrchardPlant wrongGuesses={0} animateMisses={false} />
            </div>
            <p className={styles.tagline}>
              Two friends. One word. Each miss drops a bloom — six and the orchard
              wilts.
            </p>
          </header>

          <div className={styles.modes} role="group" aria-label="Room actions">
            <button
              type="button"
              className={styles.mode}
              aria-pressed={mode === 'create'}
              onClick={() => setMode('create')}
            >
              Create a room
            </button>
            <button
              type="button"
              className={styles.mode}
              aria-pressed={mode === 'join'}
              onClick={() => setMode('join')}
            >
              Join a room
            </button>
          </div>

          <div className={styles.panelWrap}>
            {mode === 'create' ? (
              <CreateRoom onSession={onSession} />
            ) : (
              <JoinRoom onSession={onSession} />
            )}
          </div>

          {import.meta.env.DEV ? <ComponentGallery /> : null}
        </>
      )}
    </div>
  )
}
