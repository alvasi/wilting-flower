# Monorepo layout

This repo is set up so Wilting Flower is the first mini-game, not the last.

```text
/
  apps/
    wilting-flower/     # Vite React UI → GitHub Pages at /wilting-flower/
  services/
    api/                # Shared FastAPI (rooms tagged with game_id)
  docs/
  render.yaml           # API host blueprint (Render)
  package.json          # Root scripts: npm run dev:web / test:api / …
```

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
| UI | GitHub Pages → `https://alvasi.github.io/wilting-flower/` |
| API | Render (see `render.yaml`) |

Set Actions secret `VITE_API_BASE` to the Render URL (no trailing slash) so the Pages build can reach the API from phones and desktops.
