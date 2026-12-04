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

  const plantBlock = (
    <>
      <div className={styles.plant}>
        <OrchardPlant wrongGuesses={0} animateMisses={false} />
      </div>
      <BloomMeter bloomsLeft={6} />
    </>
  )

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
          <aside className={styles.vstrip} aria-label="花兒也謝了">
            <p className={styles.zhTitle}>花兒也謝了</p>
          </aside>

          <div className={styles.lobbyMain}>
            <section className={styles.copyPane}>
              <p className={styles.eyebrow}>Orchard game · Two players</p>

              <div className={styles.copyBody}>
                <div className={styles.brandRow}>
                  <p className={styles.zhTitleMobile}>花兒也謝了</p>
                  <h1 className={styles.brand}>
                    Wilting
                    <br />
                    Flower
                  </h1>
                </div>

                <div className={styles.mobileArt}>{plantBlock}</div>

                <p className={styles.tagline}>
                  Guess your friend’s secret word. Each wrong letter drops a bloom
                  from the plant. Lose all six, and it wilts.
                </p>

                {mode === null ? (
                  <div className={styles.actions} role="group" aria-label="Room actions">
                    <button
                      type="button"
                      className={styles.ink}
                      onClick={() => setMode('create')}
                    >
                      Host a room
                    </button>
                    <button
                      type="button"
                      className={styles.inkGhost}
                      onClick={() => setMode('join')}
                    >
                      Join with a code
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

              <p className={styles.footnote}>No accounts · roles swap each round</p>
            </section>

            <aside className={styles.artPane}>{plantBlock}</aside>
          </div>
        </div>
      )}
      {!session && import.meta.env.DEV ? <ComponentGallery /> : null}
    </div>
  )
}
