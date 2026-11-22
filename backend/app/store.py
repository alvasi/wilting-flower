"""Where Room objects live between HTTP requests.

deps.py creates one RoomStore and reuses it, so a room saved by POST /rooms
is still there when the other player calls POST /rooms/{code}/join.
The dict is inside this process. Restarting `fastapi dev` clears it.

Callers follow one pattern: store.get(code), change that Room in game.py,
then store.save(room). get returns None when the code is unknown.
deps.get_room turns that None into a 404.

Add:
- a dict of code -> Room
- new_code(): settings.session_code_length characters, easy to read aloud
  (leave out 0/O and 1/I/L). Retry when the code is already taken.
  game.create_room calls this.
- get(code): case-insensitive lookup. Return the room, or None.
- save(room): store it under the uppercased code.
"""

from app.models import Room


class RoomStore:
    def new_code(self) -> str:
        raise NotImplementedError

    def get(self, code: str) -> Room | None:
        raise NotImplementedError

    def save(self, room: Room) -> None:
        raise NotImplementedError
