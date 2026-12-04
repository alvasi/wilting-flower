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

1. **API (Render)**  
   - Render → New → Blueprint → select this repo (`render.yaml`).  
   - Copy the service URL (e.g. `https://wilting-flower-api.onrender.com`).

2. **GitHub Actions secret**  
   - Repo → Settings → Secrets and variables → Actions  
   - Name: `VITE_API_BASE`  
   - Value: that Render URL (no trailing slash)

3. **GitHub Pages**  
   - Repo → Settings → Pages → Source: **GitHub Actions**  
   - Merge to `main` (or run **Deploy GitHub Pages** workflow).  
   - Site: `https://alvasi.github.io/wilting-flower/`

Phones open the Pages URL; both players use the same hosted API via room codes.
