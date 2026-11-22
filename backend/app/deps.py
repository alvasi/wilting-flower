"""Values FastAPI prepares before a route function in routers/rooms.py runs.

A route argument typed as RoomStoreDep, PlayerIdDep, or RoomDep tells
FastAPI to call the matching function below and pass the result in.
The route then calls game.py with those values.

`_store` is created once at import. Every request shares it, which is why
rooms survive from one request to the next. See store.py.

player_id is the X-Player-Id header. The browser sends the id it received
from create or join. The parameter name x_player_id is how FastAPI finds
that header.

room is the Room for the `{code}` path segment. Implement get_room by
calling store.get. When that returns None, raise 404 so the route body
does not run.
"""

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
    # Look the code up with store.get. If there is no room, raise 404.
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Not implemented",
    )


RoomDep = Annotated[Room, Depends(get_room)]
