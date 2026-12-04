# Orchard plant art

## Still stages (SVG)

Replace these interim silhouette SVGs with final drawings. Current files are intentional stand-ins (transparent, no debug labels). `OrchardPlant` picks a file from `wrong_guesses` (0–6) **after** any miss animation finishes.

| File | Stage | Meaning |
|------|-------|---------|
| `flower-stage-0.svg` | 0 | Full bloom — all six orchard flowers on the plant |
| `flower-stage-1.svg` | 1 | One flower dropped |
| `flower-stage-2.svg` | 2 | Two flowers dropped |
| `flower-stage-3.svg` | 3 | Three flowers dropped |
| `flower-stage-4.svg` | 4 | Four flowers dropped |
| `flower-stage-5.svg` | 5 | Five flowers dropped (one left) |
| `flower-stage-6.svg` | 6 | Guesses exhausted — entire plant wilted |

Keep a square-ish viewBox (placeholders use `0 0 200 200`) and a **transparent** background.

## Sprite sheets (frame-by-frame motion)

Stand-ins live next to this README. `OrchardPlant` plays them when `wrongGuesses` increases:

| File | When | Spec (stand-in) |
|------|------|-----------------|
| `flower-drop.png` | Each miss before the last | 8 frames × 128×128, horizontal strip, 12 fps |
| `flower-wilt.png` | Final miss (stage → 6) | same layout |

Also mirrored in `sprites.json` and `sprites.ts` — **update all three** if you change frame size or count.

### Authoring checklist

- Format: **PNG or WebP**, transparent background
- Layout: **horizontal strip** (or grid — then set `columns` in `sprites.ts`)
- Cell size: fixed, e.g. **256×256** or **512×512** @2x
- Frame count: **8–12** for drop; optional separate wilt sheet
- Start ≈ bloom on plant; end ≈ off-canvas / faded
- Drop sheet is **reused** every miss; plant stills carry the stage change

### Runtime

`SpriteSheetPlayer` advances `background-position` one cell per frame, then `OrchardPlant` swaps to the next stage still.
