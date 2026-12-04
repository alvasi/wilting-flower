/**
 * The board for one player who is already in a room.
 * App passes in the session code and this player's id.
 *
 * Read the board from getRoom() in src/api/rooms.ts. Call it again on a timer
 * so the other player's move shows up here. The response is a RoomState
 * from src/types/room.ts. your_role tells you which controls to show.
 * setWord, guessLetter, and startNextRound are the other calls in that api file.
 * The server decides whether the move is legal.
 *
 * Custom UI building blocks:
 * - OrchardPlant for wrong_guesses (flower drop → full wilt)
 * - LetterKeyboard for guesses
 * - OrientationBar, MaskedWord, ScoreBoard, GameButton, TextField
 *
 * Add:
 * - props for the session code and this player's id
 * - poll getRoom(code, playerId)
 * - if your_role is setter and the phase is awaiting_word, a word field calls setWord
 * - if your_role is guesser and the phase is guessing, LetterKeyboard calls guessLetter
 * - show MaskedWord, guessed letters, and OrchardPlant
 * - when the phase is guesser_won or setter_won, a button calls startNextRound
 */
export function Room() {
  return (
    <section>
      <h2>Room</h2>
    </section>
  )
}
