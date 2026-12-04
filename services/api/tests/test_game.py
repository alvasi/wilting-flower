import pytest

from app.game import (
    create_room,
    guess_letter,
    join_room,
    set_word,
    start_next_round,
    to_room_state,
)
from app.models import RoundPhase, Seat
from app.store import RoomStore


def _two_player_room() -> tuple[RoomStore, object, str, str]:
    store = RoomStore()
    room = create_room(store, "Maya")
    host_id = room.host.id
    join_room(room, "Leo")
    store.save(room)
    assert room.guest is not None
    return store, room, host_id, room.guest.id


def test_create_and_join_starts_round() -> None:
    store, room, host_id, guest_id = _two_player_room()
    state = to_room_state(room, host_id)
    assert state.status == "playing"
    assert state.you_are == Seat.HOST
    assert state.your_role == "setter"
    assert state.current_round is not None
    assert state.current_round.phase == RoundPhase.AWAITING_WORD
    assert state.current_round.setter_id == host_id
    assert state.current_round.guesser_id == guest_id


def test_third_player_rejected() -> None:
    _, room, _, _ = _two_player_room()
    with pytest.raises(ValueError, match="full"):
        join_room(room, "Sam")


def test_guess_hit_and_win() -> None:
    _, room, host_id, guest_id = _two_player_room()
    set_word(room, host_id, "bee")
    guess_letter(room, guest_id, "b")
    guess_letter(room, guest_id, "e")
    round_ = room.current_round
    assert round_ is not None
    assert round_.phase == RoundPhase.GUESSER_WON
    assert room.guest is not None
    assert room.guest.wins == 1
    state = to_room_state(room, guest_id)
    assert state.current_round is not None
    assert state.current_round.masked_word == "BEE"


def test_misses_to_setter_win() -> None:
    _, room, host_id, guest_id = _two_player_room()
    set_word(room, host_id, "ZZ")
    for letter in "ABCDEF":
        guess_letter(room, guest_id, letter)
    round_ = room.current_round
    assert round_ is not None
    assert round_.phase == RoundPhase.SETTER_WON
    assert round_.wrong_guesses == 6
    assert room.host.wins == 1


def test_next_round_swaps_roles() -> None:
    _, room, host_id, guest_id = _two_player_room()
    set_word(room, host_id, "A")
    guess_letter(room, guest_id, "A")
    start_next_round(room)
    round_ = room.current_round
    assert round_ is not None
    assert round_.number == 2
    assert round_.setter_id == guest_id
    assert round_.guesser_id == host_id
    assert round_.phase == RoundPhase.AWAITING_WORD


def test_secret_word_not_in_state() -> None:
    _, room, host_id, guest_id = _two_player_room()
    set_word(room, host_id, "SECRET")
    state = to_room_state(room, guest_id)
    dumped = state.model_dump()
    assert "secret_word" not in dumped
    assert state.current_round is not None
    assert state.current_round.masked_word == "______"


def test_phrase_with_spaces_masks_and_wins() -> None:
    _, room, host_id, guest_id = _two_player_room()
    set_word(room, host_id, "ice cream")
    state = to_room_state(room, guest_id)
    assert state.current_round is not None
    assert state.current_round.masked_word == "___ _____"

    guess_letter(room, guest_id, "i")
    guess_letter(room, guest_id, "c")
    guess_letter(room, guest_id, "e")
    guess_letter(room, guest_id, "r")
    guess_letter(room, guest_id, "a")
    guess_letter(room, guest_id, "m")

    round_ = room.current_round
    assert round_ is not None
    assert round_.phase == RoundPhase.GUESSER_WON
    state = to_room_state(room, guest_id)
    assert state.current_round is not None
    assert state.current_round.masked_word == "ICE CREAM"
