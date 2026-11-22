/**
 * Guest's form. Same split as CreateRoom: this file collects the name and
 * the session code, then calls joinRoom() in src/api/rooms.ts.
 * App receives the SessionResponse and switches to Room.
 *
 * Add:
 * - a name field, a code field, and a submit button
 * - call joinRoom(code, name)
 * - pass player_id and room.code up to App
 */
export function JoinRoom() {
  return (
    <section>
      <h2>Join a room</h2>
    </section>
  )
}
