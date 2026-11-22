"""JSON that crosses the network. frontend/src/types/room.ts mirrors the
response classes below. If you add a field here, add it there too.

FastAPI reads the request classes (PlayerNameRequest, SetWordRequest,
GuessRequest) before the route function runs, and checks the return value
against RoomState or SessionResponse on the way out.

These are not the stored room. models.Room can hold secret_word.
RoomState cannot. game.to_room_state is the function that copies a Room
into a RoomState for one player.

Add validation on the way in:
- player_name: strip whitespace and reject a blank name
- word: strip, uppercase, letters only
- letter: strip, uppercase, exactly one letter
"""

from pydantic import BaseModel, Field

from app.models import Role, RoomStatus, RoundPhase, Seat


class PlayerNameRequest(BaseModel):
    player_name: str = Field(min_length=1, max_length=32)


class SetWordRequest(BaseModel):
    word: str = Field(min_length=1, max_length=32)


class GuessRequest(BaseModel):
    letter: str = Field(min_length=1, max_length=8)


class PlayerState(BaseModel):
    id: str
    name: str
    wins: int = 0


class RoundState(BaseModel):
    number: int
    phase: RoundPhase
    setter_id: str
    guesser_id: str
    # Secret with unknown letters replaced by underscores, e.g. "_A__E".
    # Null until a word is set.
    masked_word: str | None = None
    guessed_letters: list[str]
    wrong_guesses: int
    max_wrong_guesses: int


class RoomState(BaseModel):
    code: str
    status: RoomStatus
    host: PlayerState
    guest: PlayerState | None = None
    you_are: Seat | None = None
    your_role: Role | None = None
    current_round: RoundState | None = None


class SessionResponse(BaseModel):
    player_id: str
    room: RoomState
