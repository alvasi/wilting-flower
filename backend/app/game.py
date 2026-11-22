"""Hangman rules, with no HTTP.

routers/rooms.py is the caller. A handler gets a Room from deps.py, calls
one function here, then store.save, then returns to_room_state. This file
changes models.Room. It does not build status codes or read headers.

When a move is illegal (wrong player, wrong phase, third person joining),
raise ValueError. The handler in routers/rooms.py turns that into HTTP 400.

to_room_state is the bridge to schemas.py. It fills you_are and your_role
for the player_id the handler passes in, and it builds masked_word.
secret_word stays on the Round.

Write these. A round allows Round.max_wrong_guesses misses (6).

- create_room(store, player_name) -> Room
    Waiting room with a host and a session code from store.new_code().
    Player id from new_player_id().
- join_room(room, player_name) -> None
    Second player joins. Status becomes playing. Open round 1 with the host
    as setter and the guest as guesser, phase awaiting_word.
    Reject a third player.
- set_word(room, player_id, word) -> None
    Current setter only, while the phase is awaiting_word.
    Store the word in uppercase. Phase becomes guessing.
- guess_letter(room, player_id, letter) -> None
    Current guesser only, while the phase is guessing. One new letter.
    A hit shows in the mask. A miss increments wrong_guesses.
    Completing the word is guesser_won. Reaching max_wrong_guesses is setter_won.
    Increment the winner's wins.
- start_next_round(room) -> None
    Only after the current round has a winner.
    The previous guesser becomes the setter.
- to_room_state(room, player_id) -> RoomState
    Fill you_are and your_role. Use a masked word such as "_A__E".
    Leave secret_word off the response.
"""

from app.models import Room
from app.schemas import RoomState
from app.store import RoomStore


def create_room(store: RoomStore, player_name: str) -> Room:
    raise NotImplementedError


def join_room(room: Room, player_name: str) -> None:
    raise NotImplementedError


def set_word(room: Room, player_id: str, word: str) -> None:
    raise NotImplementedError


def guess_letter(room: Room, player_id: str, letter: str) -> None:
    raise NotImplementedError


def start_next_round(room: Room) -> None:
    raise NotImplementedError


def to_room_state(room: Room, player_id: str) -> RoomState:
    raise NotImplementedError
