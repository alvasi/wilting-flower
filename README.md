# Minigames

Monorepo for small two-player games. **Wilting Flower** is the first app; the
API is shared for games you add later.

Layout notes: [docs/monorepo.md](docs/monorepo.md).  
Design choices (Wilting Flower): [docs/decisions.md](docs/decisions.md).

## Apps

| App | Path | Live UI |
|-----|------|---------|
| Wilting Flower | `apps/wilting-flower` | https://alvasi.github.io/wilting-flower/ |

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

## Deploy (Wilting Flower)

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

## Repo name

GitHub repo slug should be **`minigames`** (umbrella). Keep `apps/wilting-flower`
and the Pages path `/wilting-flower/` as the game brand. If the remote is still
`alvasi/wilting-flower`, rename it under **Settings → General → Repository name**,
then update local remotes:

```bash
git remote set-url origin https://github.com/alvasi/minigames.git
```
