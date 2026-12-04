"""Objects the server keeps in memory. store.py holds them between requests.
game.py changes them. schemas.py is a separate copy for the browser.

secret_word lives on Round. The guesser's browser must not receive it.
game.to_room_state builds a schemas.RoomState, whose current round has
masked_word instead.

Seat is the chair (host or guest) and stays put. Role is setter or guesser
and swaps each round. Both are needed because a player's chair and their
job are different facts.
"""

from enum import StrEnum
from uuid import uuid4

from pydantic import BaseModel, Field


class RoomStatus(StrEnum):
    WAITING = "waiting"
    PLAYING = "playing"


class RoundPhase(StrEnum):
    AWAITING_WORD = "awaiting_word"
    GUESSING = "guessing"
    GUESSER_WON = "guesser_won"
    SETTER_WON = "setter_won"


class Seat(StrEnum):
    """Which chair a player occupies. This does not change between rounds."""

    HOST = "host"
    GUEST = "guest"


class Role(StrEnum):
    """Who sets the word and who guesses. These swap every round."""

    SETTER = "setter"
    GUESSER = "guesser"


def new_player_id() -> str:
    return uuid4().hex


class Player(BaseModel):
    id: str
    name: str
    wins: int = 0


class Round(BaseModel):
    number: int
    setter_id: str
    guesser_id: str
    secret_word: str | None = None
    guessed_letters: list[str] = Field(default_factory=list)
    wrong_guesses: int = 0
    max_wrong_guesses: int = 6
    phase: RoundPhase = RoundPhase.AWAITING_WORD
    hint_requested: bool = False
    hint_typing: bool = False
    hint_text: str | None = None


class Room(BaseModel):
    code: str
    # Shared API can host multiple mini-games; rooms are tagged by game_id.
    game_id: str = "wilting-flower"
    status: RoomStatus = RoomStatus.WAITING
    host: Player
    guest: Player | None = None
    rounds: list[Round] = Field(default_factory=list)

    @property
    def current_round(self) -> Round | None:
        if not self.rounds:
            return None
        return self.rounds[-1]
