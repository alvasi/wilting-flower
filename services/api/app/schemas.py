"""JSON that crosses the network. apps/wilting-flower/src/types/room.ts
mirrors the response classes below. If you add a field here, add it there too.
"""

from pydantic import BaseModel, Field, field_validator

from app.models import Role, RoomStatus, RoundPhase, Seat


class PlayerNameRequest(BaseModel):
    player_name: str = Field(min_length=1, max_length=32)

    @field_validator("player_name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("player name cannot be blank")
        return cleaned


class SetWordRequest(BaseModel):
    word: str = Field(min_length=1, max_length=32)

    @field_validator("word")
    @classmethod
    def normalize_word(cls, value: str) -> str:
        cleaned = value.strip().upper()
        if not cleaned.isalpha():
            raise ValueError("word must contain letters only")
        return cleaned


class GuessRequest(BaseModel):
    letter: str = Field(min_length=1, max_length=8)

    @field_validator("letter")
    @classmethod
    def normalize_letter(cls, value: str) -> str:
        cleaned = value.strip().upper()
        if len(cleaned) != 1 or not cleaned.isalpha():
            raise ValueError("guess must be exactly one letter")
        return cleaned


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
    game_id: str
    status: RoomStatus
    host: PlayerState
    guest: PlayerState | None = None
    you_are: Seat | None = None
    your_role: Role | None = None
    current_round: RoundState | None = None


class SessionResponse(BaseModel):
    player_id: str
    room: RoomState
