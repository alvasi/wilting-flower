/**
 * JSON the browser is allowed to see. Keep this file in step with
 * services/api/app/schemas.py. api/rooms.ts parses responses into these types,
 * and the screen components read them.
 *
 * There is no secret_word here. The board shows masked_word, such as "_A__E".
 * The real word stays on the server in models.Round.
 */

export type RoomStatus = 'waiting' | 'playing'

export type RoundPhase =
  | 'awaiting_word'
  | 'guessing'
  | 'guesser_won'
  | 'setter_won'

export type Seat = 'host' | 'guest'

export type Role = 'setter' | 'guesser'

export interface PlayerState {
  id: string
  name: string
  wins: number
}

export interface RoundState {
  number: number
  phase: RoundPhase
  setter_id: string
  guesser_id: string
  masked_word: string | null
  guessed_letters: string[]
  wrong_guesses: number
  max_wrong_guesses: number
  hint_requested: boolean
  hint_typing: boolean
  hint_text: string | null
}

export interface RoomState {
  code: string
  /** Which mini-game this room belongs to (shared API for future games). */
  game_id: string
  status: RoomStatus
  host: PlayerState
  guest: PlayerState | null
  you_are: Seat | null
  your_role: Role | null
  current_round: RoundState | null
}

export interface SessionResponse {
  player_id: string
  room: RoomState
}
