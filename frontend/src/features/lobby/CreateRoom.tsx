/**
 * Host's form. This component draws the form and calls createRoom()
 * in src/api/rooms.ts. It does not store the room or decide turns.
 *
 * Add:
 * - a name field and a submit button (use TextField + GameButton)
 * - call createRoom(name)
 * - show room.code with RoomCodeDisplay so the other player can join
 * - pass player_id and room.code up to App so App can render Room
 */
export function CreateRoom() {
  return (
    <section>
      <h2>Create a room</h2>
    </section>
  )
}
