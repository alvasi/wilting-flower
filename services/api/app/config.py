"""Values other modules read instead of scattering literals.

main.py reads cors_origins when it allows the Vite / GitHub Pages frontends.
CORS_ORIGINS env var is a comma-separated list that replaces the defaults
when set (used on Render).
"""

import os

from pydantic import BaseModel, Field


def _default_cors_origins() -> list[str]:
    raw = os.getenv("CORS_ORIGINS", "").strip()
    if raw:
        return [origin.strip() for origin in raw.split(",") if origin.strip()]
    return [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://alvasi.github.io",
    ]


class Settings(BaseModel):
    cors_origins: list[str] = Field(default_factory=_default_cors_origins)
    session_code_length: int = 4


settings = Settings()
