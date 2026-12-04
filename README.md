# Wilting Flower - a web app game for friends to kill time

Two players share a room code. One sets a word; the other guesses letters.
Each wrong guess drops an orchard flower. After six misses, the plant wilts.

**Stack:** Python FastAPI backend + React/TypeScript frontend.

Design choices and rationale live in [docs/decisions.md](docs/decisions.md).

## Run the prototype

```bash
# terminal 1 — API
cd backend && uv sync && uv run fastapi dev --host 127.0.0.1 --port 8000

# terminal 2 — UI (proxies /rooms to :8000)
cd frontend && npm install && npm run dev
```

Open two browser windows on the Vite URL. Create a room in one, join with the code in the other.
