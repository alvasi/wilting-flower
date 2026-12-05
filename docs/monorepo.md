# Monorepo layout

This repo (**minigames**) holds small multiplayer games. Wilting Flower is the
first app, not the last. The GitHub slug is the umbrella; each game keeps its
own folder and Pages path.

```text
/
  apps/
    wilting-flower/     # Vite React UI → GitHub Pages at /wilting-flower/
  services/
    api/                # Shared FastAPI (rooms tagged with game_id)
  docs/
  render.yaml           # API host blueprint (Render)
  package.json          # Root name: minigames; scripts: npm run dev:web / test:api / …
```

## Naming

| Layer | Name | Why |
|-------|------|-----|
| GitHub repo / root package | `minigames` | Collection of games |
| App folder + Pages path | `wilting-flower` | Product brand for this hangman game |
| Render API service | `wilting-flower-api` | First consumer of the shared API (fine to keep) |

Do **not** rename `apps/wilting-flower` when renaming the repo.

## Adding another mini-game later

1. Add `apps/<game-name>/` (another Vite app, or routes inside a future shell app).
2. Reuse `services/api` — create rooms with a new `game_id` (today defaults to `wilting-flower`).
3. Deploy that UI under `alvasi.github.io/<game-name>/` (extra Pages workflow or a small site shell).
4. Keep shared lobby/presence concerns in `services/api`; game-specific rules can live in modules beside `game.py`.

## Local development

```bash
# terminal 1
npm run dev:api

# terminal 2
npm run dev:web
```

## Production

| Piece | Where |
|-------|--------|
| UI (Wilting Flower) | GitHub Pages → `https://alvasi.github.io/wilting-flower/` |
| API | Render (see `render.yaml`) |

Set Actions secret `VITE_API_BASE` to the Render URL (no trailing slash) so the Pages build can reach the API from phones and desktops.
