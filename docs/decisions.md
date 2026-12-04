# Design decisions

A simple log of choices and why we made them. Add new bullets under the right category when something sticks. Keep each line short: **decision** — rationale.

## Product

- **Two-player casual word game** — friends kill time together; no accounts or solo mode for v1.
- **Join with a short room code** — lowest friction to get both people in the same session.
- **Six wrong guesses, then lose the round** — classic hangman tension without a gallows.
- **Host/guest seats stay fixed; setter/guesser roles swap each round** — fair turn-taking without reshuffling who “owns” the room.

## Architecture

- **Monorepo (`apps/` + `services/`)** — Wilting Flower is the first mini-game; shared API can host more games later (`docs/monorepo.md`).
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
- **Orchard mist palette (leaf + blossom)** — cool field greens with rose petals; avoid generic cream/terracotta AI defaults.
- **One control kit** — primary = darkest leaf fill; secondary = surface + stem outline; ghost = Leave; petal is bloom accent only (not a second primary).
- **Segmented Create|Join capsule** — one shared track in the lobby instead of two loose pills.
- **Interim plant silhouettes** — clean transparent SVGs (no ART SLOT chrome); caption off in product UI until final drawings land.
- **Waiting is a share moment** — oversized code, Copy as primary with Copied feedback, pulsing empty guest seat, plant present; hide win counts until play.
- **Lobby is product, not scaffold** — brand + plant + one create/join mode; component gallery only in local `import.meta.env.DEV`.
- **Orchard flower drops instead of hangman** — each miss drops a bloom; exhausted guesses wilt the whole plant.
- **Seven still stages (0–6)** — stage art follows `wrong_guesses`; transparent, square-ish frames.
- **Frame-by-frame sprite sheets for motion** — hand-drawn drop/wilt; plant stills hold the pose before/after.
- **Placeholder art first** — stand-in SVGs/PNGs so engineering and art can move in parallel (export notes in `apps/wilting-flower/src/assets/flower/README.md`).

## Design process

- **Wireframe before full screens** — clickable flow to align on structure, then scaffold React.
- **Component gallery in the app** — review custom controls and plant animation without a live room.
- **Decision log in this file** — keep rationale here; keep asset how-tos next to the assets.
- **EU-style git commits** — `type(scope): subject` with imperative, lowercase subject (see EU System git guidelines).
