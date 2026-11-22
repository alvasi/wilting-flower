/**
 * The only file that talks to the server. Screens call these functions.
 * They return the shapes in src/types/room.ts, which mirror backend schemas.py.
 *
 * In dev the page is http://127.0.0.1:5173. fetch("/rooms") stays on that
 * origin. vite.config.ts forwards /rooms and /health to FastAPI on port 8000.
 * FastAPI then runs routers/rooms.py.
 *
 * After create or join, keep player_id in App and send it on later requests
 * as the X-Player-Id header. deps.py on the server reads that header.
 *
 * Add:
 * - createRoom(playerName)
 *     POST /rooms
 *     body: { player_name }
 *     returns SessionResponse. Keep player_id. room.code is the session code.
 * - joinRoom(code, playerName)
 *     POST /rooms/{code}/join
 *     body: { player_name }
 *     returns SessionResponse
 * - getRoom(code, playerId)
 *     GET /rooms/{code}
 *     header: X-Player-Id
 *     returns RoomState. Poll this so both players see the same board.
 * - setWord(code, playerId, word)
 *     POST /rooms/{code}/word
 *     body: { word }
 *     Only the setter, and only while the round is waiting for a word.
 * - guessLetter(code, playerId, letter)
 *     POST /rooms/{code}/guesses
 *     body: { letter }
 *     Only the guesser, one letter at a time.
 * - startNextRound(code, playerId)
 *     POST /rooms/{code}/rounds
 *     After the round has a winner. The previous guesser sets the next word.
 */
export {}
