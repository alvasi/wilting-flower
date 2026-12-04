// Screen switch for the whole app.
// Create/join return SessionResponse; App keeps player_id + code and shows Room.

import { useState } from 'react'
import { BloomMeter, OrchardPlant } from './components/index.ts'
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

type LobbyMode = 'create' | 'join' | null

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [mode, setMode] = useState<LobbyMode>(null)

  function onSession(next: SessionResponse) {
    setSession({ playerId: next.player_id, code: next.room.code })
  }

  return (
    <div className={session ? styles.shellRoom : styles.shellLobby}>
      {session ? (
        <Room
          code={session.code}
          playerId={session.playerId}
          onLeave={() => setSession(null)}
        />
      ) : (
        <div className={styles.lobby}>
          <section className={styles.copyPane}>
            <div className={styles.metaRow}>
              <p className={styles.eyebrow}>Orchard Series · Bloom 01</p>
              <div className={styles.petalRail} aria-hidden>
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>

            <div className={styles.copyBody}>
              <h1 className={styles.brand}>
                Wilting
                <br />
                Flower
              </h1>
              <p className={styles.tagline}>
                Two friends tend one plant. Guess the secret word — each miss
                drops a bloom. Six petals gone, and the orchard wilts.
              </p>

              {mode === null ? (
                <div className={styles.actions} role="group" aria-label="Room actions">
                  <button
                    type="button"
                    className={styles.ink}
                    onClick={() => setMode('create')}
                  >
                    Open the orchard
                  </button>
                  <button
                    type="button"
                    className={styles.inkGhost}
                    onClick={() => setMode('join')}
                  >
                    Enter with a code
                  </button>
                </div>
              ) : (
                <div className={styles.panelWrap}>
                  <button
                    type="button"
                    className={styles.back}
                    onClick={() => setMode(null)}
                  >
                    ← Back
                  </button>
                  {mode === 'create' ? (
                    <CreateRoom onSession={onSession} />
                  ) : (
                    <JoinRoom onSession={onSession} />
                  )}
                </div>
              )}
            </div>

            <p className={styles.footnote}>
              No accounts · six blooms · roles swap each round
            </p>
          </section>

          <aside className={styles.artPane} aria-hidden={mode !== null}>
            <div className={styles.plant}>
              <OrchardPlant wrongGuesses={0} animateMisses={false} />
            </div>
            <BloomMeter bloomsLeft={6} />
          </aside>
        </div>
      )}
      {!session && import.meta.env.DEV ? <ComponentGallery /> : null}
    </div>
  )
}
