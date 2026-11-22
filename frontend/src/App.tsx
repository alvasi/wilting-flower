// Screen switch for the whole app.
//
// CreateRoom and JoinRoom collect input and call src/api/rooms.ts.
// When that call returns a SessionResponse, keep player_id and room.code
// here, hide the lobby, and render Room with those two values.
// Room polls and sends moves through the same api module.
// This file should not know hangman rules or build request JSON.

import { CreateRoom } from './features/lobby/CreateRoom.tsx'
import { JoinRoom } from './features/lobby/JoinRoom.tsx'
import { Room } from './features/room/Room.tsx'

export default function App() {
  return (
    <main>
      <h1>花兒也謝了</h1>
      <CreateRoom />
      <JoinRoom />
      <Room />
    </main>
  )
}
