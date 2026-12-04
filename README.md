# Wilting Flower

Two-player word game for friends. Each wrong guess drops an orchard flower.
After six misses, the plant wilts.

This repo is a **mini-game monorepo**: Wilting Flower is the first app; the API
is shared for games you add later. Layout notes: [docs/monorepo.md](docs/monorepo.md).
Design choices: [docs/decisions.md](docs/decisions.md).

## Layout

```text
apps/wilting-flower   → UI (GitHub Pages)
services/api          → FastAPI rooms backend (Render)
```

## Run locally

```bash
# terminal 1 — API
npm run dev:api
# or: cd services/api && uv sync && uv run fastapi dev --host 127.0.0.1 --port 8000

# terminal 2 — UI (proxies /rooms to :8000)
npm run dev:web
# first time: cd apps/wilting-flower && npm install
```

Open two browser windows on the Vite URL. Create a room in one, join with the code in the other.

## Deploy (portfolio URL)

Target UI: **https://alvasi.github.io/wilting-flower/**

1. **API (Render)** — Blueprint or Web Service from `services/api`  
   (`https://wilting-flower-api.onrender.com`).
2. **GitHub Pages** → Source: **GitHub Actions**  
   Production API URL lives in `apps/wilting-flower/.env.production`  
   (public; optional Actions secret `VITE_API_BASE` overrides it).
3. Merge to `main` or run **Deploy GitHub Pages**. The build **fails** if the
   bundle does not include the Render host (prevents “Request failed” to Pages).

## Tests

```bash
npm test          # API pytest + web vitest
npm run test:api
npm run test:web
```

Phones open the Pages URL; both players use the same hosted API via room codes.
