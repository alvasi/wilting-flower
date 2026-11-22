"""HTTP for a room. Replace each `not_implemented()`.

main.py mounts this router at /rooms. FastAPI fills the arguments before
your code runs:

- body comes from schemas.py. A bad name, word, or letter is rejected with
  422 and the function is not called.
- store, room, and player_id come from deps.py. room is a 404 when the
  code is unknown, once you write deps.get_room.
- create_room has no room argument because the room does not exist yet.

Inside a handler, call game.py, then store.save, then return
game.to_room_state. Create and join also put the new player's id on
SessionResponse. Catch ValueError from game.py and raise HTTP 400.
Do not reimplement the turn rules in this file.

POST /rooms                 game.create_room
POST /rooms/{code}/join     game.join_room
GET  /rooms/{code}          game.to_room_state
POST /rooms/{code}/word     game.set_word
POST /rooms/{code}/guesses  game.guess_letter
POST /rooms/{code}/rounds   game.start_next_round
"""

from typing import NoReturn

from fastapi import APIRouter, HTTPException, status

from app.deps import PlayerIdDep, RoomDep, RoomStoreDep
from app.schemas import (
    GuessRequest,
    PlayerNameRequest,
    RoomState,
    SessionResponse,
    SetWordRequest,
)

router = APIRouter(prefix="/rooms", tags=["rooms"])


def not_implemented() -> NoReturn:
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Not implemented",
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_room(body: PlayerNameRequest, store: RoomStoreDep) -> SessionResponse:
    """Create a waiting room and return its session code."""
    not_implemented()


@router.post("/{code}/join", status_code=status.HTTP_201_CREATED)
def join_room(
    body: PlayerNameRequest,
    room: RoomDep,
    store: RoomStoreDep,
) -> SessionResponse:
    """Join a waiting room with its session code."""
    not_implemented()


@router.get("/{code}")
def get_room_state(room: RoomDep, player_id: PlayerIdDep) -> RoomState:
    """Read the room as this player should see it."""
    not_implemented()


@router.post("/{code}/word")
def set_word(
    body: SetWordRequest,
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    """Setter submits the secret word for the current round."""
    not_implemented()


@router.post("/{code}/guesses")
def guess_letter(
    body: GuessRequest,
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    """Guesser tries one letter."""
    not_implemented()


@router.post("/{code}/rounds", status_code=status.HTTP_201_CREATED)
def start_next_round(
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    """Open the next round and swap setter and guesser."""
    not_implemented()
