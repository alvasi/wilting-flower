"""Values FastAPI prepares before a route function in routers/rooms.py runs."""

from typing import Annotated

from fastapi import Depends, Header, HTTPException, Path, status

from app.models import Room
from app.store import RoomStore

_store = RoomStore()


def get_room_store() -> RoomStore:
    return _store


RoomStoreDep = Annotated[RoomStore, Depends(get_room_store)]


def require_player_id(
    x_player_id: Annotated[str, Header(min_length=1)],
) -> str:
    return x_player_id


PlayerIdDep = Annotated[str, Depends(require_player_id)]


def get_room(
    code: Annotated[str, Path(min_length=1, max_length=8)],
    store: RoomStoreDep,
) -> Room:
    room = store.get(code)
    if room is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="room not found",
        )
    return room


RoomDep = Annotated[Room, Depends(get_room)]
