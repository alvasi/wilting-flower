// Screen switch for the whole app.
// Create/join return SessionResponse; App keeps player_id + code and shows Room.

import { useState } from 'react'
import { CreateRoom } from './features/lobby/CreateRoom.tsx'
import { JoinRoom } from './features/lobby/JoinRoom.tsx'
import lobbyStyles from './features/lobby/Lobby.module.css'
import { Room } from './features/room/Room.tsx'
import { ComponentGallery } from './features/showcase/ComponentGallery.tsx'
import type { SessionResponse } from './types/room.ts'

type Session = {
  playerId: string
  code: string
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)

  function onSession(next: SessionResponse) {
    setSession({ playerId: next.player_id, code: next.room.code })
  }

  return (
    <main>
      <h1>Wilting Flower</h1>
      <p>
        Two-player word game. Each wrong guess drops an orchard flower. Six misses
        and the plant wilts.
      </p>

      {session ? (
        <Room
          code={session.code}
          playerId={session.playerId}
          onLeave={() => setSession(null)}
        />
      ) : (
        <>
          <div className={lobbyStyles.lobby}>
            <CreateRoom onSession={onSession} />
            <JoinRoom onSession={onSession} />
          </div>
          <ComponentGallery />
        </>
      )}
    </main>
  )
}
