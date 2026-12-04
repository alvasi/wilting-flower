"""HTTP for a room. Turn rules live in game.py."""

from fastapi import APIRouter, HTTPException, status

from app import game
from app.deps import PlayerIdDep, RoomDep, RoomStoreDep
from app.schemas import (
    GuessRequest,
    HintRequest,
    HintTypingRequest,
    PlayerNameRequest,
    RoomState,
    SessionResponse,
    SetWordRequest,
)

router = APIRouter(prefix="/rooms", tags=["rooms"])


def _bad_request(exc: ValueError) -> HTTPException:
    return HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post("", status_code=status.HTTP_201_CREATED)
def create_room(body: PlayerNameRequest, store: RoomStoreDep) -> SessionResponse:
    room = game.create_room(store, body.player_name)
    return SessionResponse(
        player_id=room.host.id,
        room=game.to_room_state(room, room.host.id),
    )


@router.post("/{code}/join", status_code=status.HTTP_201_CREATED)
def join_room(
    body: PlayerNameRequest,
    room: RoomDep,
    store: RoomStoreDep,
) -> SessionResponse:
    try:
        game.join_room(room, body.player_name)
    except ValueError as exc:
        raise _bad_request(exc) from exc
    assert room.guest is not None
    store.save(room)
    return SessionResponse(
        player_id=room.guest.id,
        room=game.to_room_state(room, room.guest.id),
    )


@router.get("/{code}")
def get_room_state(room: RoomDep, player_id: PlayerIdDep) -> RoomState:
    return game.to_room_state(room, player_id)


@router.post("/{code}/word")
def set_word(
    body: SetWordRequest,
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    try:
        game.set_word(room, player_id, body.word)
    except ValueError as exc:
        raise _bad_request(exc) from exc
    store.save(room)
    return game.to_room_state(room, player_id)


@router.post("/{code}/guesses")
def guess_letter(
    body: GuessRequest,
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    try:
        game.guess_letter(room, player_id, body.letter)
    except ValueError as exc:
        raise _bad_request(exc) from exc
    store.save(room)
    return game.to_room_state(room, player_id)


@router.post("/{code}/rounds", status_code=status.HTTP_201_CREATED)
def start_next_round(
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    try:
        game.start_next_round(room)
    except ValueError as exc:
        raise _bad_request(exc) from exc
    store.save(room)
    return game.to_room_state(room, player_id)


@router.post("/{code}/hint-request")
def request_hint(
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    try:
        game.request_hint(room, player_id)
    except ValueError as exc:
        raise _bad_request(exc) from exc
    store.save(room)
    return game.to_room_state(room, player_id)


@router.post("/{code}/hint-typing")
def set_hint_typing(
    body: HintTypingRequest,
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    try:
        game.set_hint_typing(room, player_id, body.typing)
    except ValueError as exc:
        raise _bad_request(exc) from exc
    store.save(room)
    return game.to_room_state(room, player_id)


@router.post("/{code}/hint")
def send_hint(
    body: HintRequest,
    room: RoomDep,
    player_id: PlayerIdDep,
    store: RoomStoreDep,
) -> RoomState:
    try:
        game.send_hint(room, player_id, body.text)
    except ValueError as exc:
        raise _bad_request(exc) from exc
    store.save(room)
    return game.to_room_state(room, player_id)
