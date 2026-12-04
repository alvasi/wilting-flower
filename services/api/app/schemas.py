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
    # Includes spaces for short phrases ("ICE CREAM"). Letters + spaces only.
    word: str = Field(min_length=1, max_length=32)

    @field_validator("word")
    @classmethod
    def normalize_word(cls, value: str) -> str:
        cleaned = " ".join(value.upper().split())
        if not cleaned or not any(ch.isalpha() for ch in cleaned):
            raise ValueError("word must include at least one letter")
        if any(not (ch.isalpha() or ch == " ") for ch in cleaned):
            raise ValueError("word may only contain letters and spaces")
        if len(cleaned) > 32:
            raise ValueError("word must be at most 32 characters")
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


class HintRequest(BaseModel):
    text: str = Field(min_length=1, max_length=80)

    @field_validator("text")
    @classmethod
    def normalize_hint(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("hint cannot be blank")
        return cleaned


class HintTypingRequest(BaseModel):
    typing: bool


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
    # Spaces in phrases stay as spaces. Null until a word is set.
    masked_word: str | None = None
    guessed_letters: list[str]
    wrong_guesses: int
    max_wrong_guesses: int
    hint_requested: bool = False
    hint_typing: bool = False
    hint_text: str | None = None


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
