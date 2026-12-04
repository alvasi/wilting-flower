// Screen switch for the whole app.
//
// CreateRoom and JoinRoom collect input and call src/api/rooms.ts.
// When that call returns a SessionResponse, keep player_id and room.code
// here, hide the lobby, and render Room with those two values.
// Room polls and sends moves through the same api module.
// This file should not know hangman rules or build request JSON.
//
// ComponentGallery is a design scaffold only — remove from the main path
// once lobby/room screens consume the custom components.

import { CreateRoom } from './features/lobby/CreateRoom.tsx'
import { JoinRoom } from './features/lobby/JoinRoom.tsx'
import { Room } from './features/room/Room.tsx'
import { ComponentGallery } from './features/showcase/ComponentGallery.tsx'

export default function App() {
  return (
    <main>
      <h1>Wilting Flower</h1>
      <p>
        Two-player word game. Each wrong guess drops an orchard flower. Six misses
        and the plant wilts.
      </p>
      <CreateRoom />
      <JoinRoom />
      <Room />
      <ComponentGallery />
    </main>
  )
}
