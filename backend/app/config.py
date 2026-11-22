"""Values other modules read instead of scattering literals.

main.py reads cors_origins when it allows the Vite dev server.
store.new_code() should read session_code_length when it builds a code.
The number of misses in a round is models.Round.max_wrong_guesses, so a
round already in progress keeps the limit it started with.
"""

from pydantic import BaseModel


class Settings(BaseModel):
    cors_origins: list[str] = [
        "http://localhost:5173",
    ]
    session_code_length: int = 4


settings = Settings()
