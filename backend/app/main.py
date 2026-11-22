"""Process entry. `fastapi dev` imports the `app` object at the bottom.

A request hits this file first. CORS lets the Vite page on port 5173 call
the API. `/health` is registered here. Any path under `/rooms` is forwarded
to routers/rooms.py.

Follow one guess from the browser:
  Room.tsx -> src/api/rooms.ts -> vite proxy -> this file
  -> routers/rooms.py -> deps.py -> game.py -> models.Room
  -> store.py -> schemas.RoomState -> back to the browser.

This file does not contain hangman rules. Those are in game.py.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.config import settings
from app.routers.rooms import router as rooms_router


class HealthResponse(BaseModel):
    status: str


def create_app() -> FastAPI:
    app = FastAPI(
        title="Wilting Flower",
        summary="Two-player hangman. One player opens a room, the other joins with a code, and they swap who sets the word.",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    def health() -> HealthResponse:
        return HealthResponse(status="ok")

    app.include_router(rooms_router)
    return app


app = create_app()
