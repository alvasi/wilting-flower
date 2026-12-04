"""Where Room objects live between HTTP requests.

deps.py creates one RoomStore and reuses it, so a room saved by POST /rooms
is still there when the other player calls POST /rooms/{code}/join.
The dict is inside this process. Restarting `fastapi dev` clears it.
"""

import secrets
import string

from app.config import settings
from app.models import Room

# Easy to read aloud: no 0/O or 1/I/L.
_CODE_ALPHABET = "".join(
    ch for ch in (string.ascii_uppercase + string.digits) if ch not in "0O1IL"
)


class RoomStore:
    def __init__(self) -> None:
        self._rooms: dict[str, Room] = {}

    def new_code(self) -> str:
        length = settings.session_code_length
        for _ in range(64):
            code = "".join(secrets.choice(_CODE_ALPHABET) for _ in range(length))
            if code not in self._rooms:
                return code
        raise RuntimeError("could not allocate a free room code")

    def get(self, code: str) -> Room | None:
        return self._rooms.get(code.upper())

    def save(self, room: Room) -> None:
        self._rooms[room.code.upper()] = room
