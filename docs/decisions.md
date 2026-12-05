# Design decisions

A simple log of choices and why we made them. Add new bullets under the right category when something sticks. Keep each line short: **decision** — rationale.

## Product

- **Two-player casual word game** — friends kill time together; no accounts or solo mode for v1.
- **Join with a short room code** — lowest friction to get both people in the same session.
- **Six wrong guesses, then lose the round** — classic hangman tension without a gallows.
- **Host/guest seats stay fixed; setter/guesser roles swap each round** — fair turn-taking without reshuffling who “owns” the room.

## Architecture

- **Monorepo named `minigames` (`apps/` + `services/`)** — umbrella repo/package; Wilting Flower stays `apps/wilting-flower` with Pages path `/wilting-flower/` (`docs/monorepo.md`).
- **Monorepo layout (`apps/` + `services/`)** — Wilting Flower is the first mini-game; shared API can host more games later.
- **Python FastAPI backend + React/TypeScript frontend** — clear API boundary; typed models on both sides.
- **Rooms tagged with `game_id`** — shared lobby/API without assuming one game forever.
- **UI on GitHub Pages, API on Render** — static portfolio URL (`alvasi.github.io/wilting-flower`) cannot run FastAPI; split is the usual pattern.
- **Production API URL in `.env.production`** — public Render origin must be baked into the Pages build; empty `VITE_API_BASE` made create-room hit GitHub (405) and look like “Request failed.”
- **CI guards the bundle** — Pages deploy greps for the Render host; API/web unit tests cover create/join errors.
- **In-memory rooms on the server** — fine for a prototype; no database until persistence matters.
- **Browser polls room state** — simple sync for two clients without WebSockets yet.
- **One API module on the client (`apps/wilting-flower/src/api/rooms.ts`)** — screens never talk HTTP directly; `VITE_API_BASE` for production.
- **Custom UI under `apps/wilting-flower/src/components/`** — game chrome is first-class, not a generic UI kit.
- **Art slots under `apps/wilting-flower/src/assets/flower/`** — stills and sprite sheets can be replaced without rewiring gameplay.

## UX

- **One job per screen** — landing is create *or* join; do not stack lobby and board.
- **Dedicated host waiting state** — oversized code, copy/share, clear “waiting for friend.”
- **Orientation bar in-room** — always show whether you are setting or guessing (and when you are waiting).
- **Letter pad for guesses** — tap A–Z; disable used letters instead of free-text.
- **Misses shown as the plant, not a number alone** — the metaphor *is* the progress meter.
- **English UI for now** — ship one language first; room codes stay Latin characters for easy typing.

## Visual design and art

- **Shared design tokens for space, type, radius, and controls** — components use `--space-*`, `--text-*`, `--radius-*`, `--control-*` so the UI stays consistent when art and screens evolve (`apps/wilting-flower/src/styles/tokens.css`).
- **Calligraphy chic on a paper field (era 05)** — warm paper page, ink rules, leaf wash only on the art panel; stronger contrast so the plant and blooms carry the imagery (`docs/design-evolution.md`).
- **Bilingual brand: Wilting Flower + 花兒也謝了** — closer to the original game title; Chinese is a vertical strip only (not under the English title); no decorative 花 seal (花 is already in the name).
- **Plain English, metaphor in the picture** — Host / Join, bloom costs, wilt vs word-found; avoid overworked orchard/brush idioms in every line.
- **Full-page sage / mint field rejected** — green-on-green flattened hierarchy and felt less brand-specific than ink-on-paper.
- **Lobby is product, not scaffold** — brand + plant + one create/join path; component gallery only in local `import.meta.env.DEV`.
- **Orchard flower drops instead of hangman** — each miss drops a bloom; exhausted guesses wilt the whole plant.
- **Seven still stages (0–6)** — stage art follows `wrong_guesses`; transparent, square-ish frames.
- **Frame-by-frame sprite sheets for motion** — hand-drawn drop/wilt; plant stills hold the pose before/after.
- **Placeholder art first** — stand-in SVGs/PNGs so engineering and art can move in parallel (export notes in `apps/wilting-flower/src/assets/flower/README.md`).

## Design process

- **Wireframe before full screens** — clickable flow to align on structure, then scaffold React.
- **Component gallery in the app** — review custom controls and plant animation without a live room.
- **Design evolution screenshots** — eras live in `docs/design-evolution.md` with PNGs under `docs/design/evolution/` so visual changes stay reviewable.
- **Era 05 locked for implementation** — calligraphy chic / paper field + 花兒也謝了; era 04 kept as a superseded study.
- **Decision log in this file** — keep rationale here; keep asset how-tos next to the assets.
- **EU-style git commits** — `type(scope): subject` with imperative, lowercase subject (see EU System git guidelines).
