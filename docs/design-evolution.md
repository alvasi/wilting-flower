# Design evolution

Visual history of Wilting Flower’s UI. Each era keeps a few screenshots so we can see how the product look changed — not just what we decided in [`decisions.md`](decisions.md).

**Current direction (era 05):** calligraphy chic on a paper field, bilingual brand (**Wilting Flower** / **花兒也謝了**). Implementation should match those frames unless this doc is updated first.

---

## 01 · Scaffold

Stacked create + join forms, warm cream field, gallery chrome still in the page. Product not yet separated from the component lab.

![Scaffold lobby](design/evolution/01-scaffold-lobby.png)

---

## 02 · Orchard mist

Cool leaf + blossom palette, brand-first lobby, create/join as a mode toggle. Waiting still thin (code + empty scoreboard).

![Orchard mist lobby](design/evolution/02-orchard-mist-lobby.png)

![Orchard mist waiting](design/evolution/02-orchard-mist-waiting.png)

---

## 03 · Interim sleek polish

Cleaner plant silhouettes, segmented Create|Join, waiting as a share card with Copy feedback. Still a centered mobile column — readable, but not yet editorial or web-wide.

![Interim polish lobby](design/evolution/03-interim-polish-lobby.png)

![Interim polish waiting](design/evolution/03-interim-polish-waiting.png)

---

## 04 · Editorial flower (superseded)

Magazine pacing and bloom meter on a full sage field. Useful study for web-first splits, but the all-over green washed out the plant and drifted from the original Chinese title’s tone.

![Editorial flower lobby desktop](design/evolution/04-editorial-flower-lobby-desktop.png)

![Editorial flower invite desktop](design/evolution/04-editorial-flower-invite-desktop.png)

![Editorial flower play desktop](design/evolution/04-editorial-flower-play-desktop.png)

![Editorial flower wilt desktop](design/evolution/04-editorial-flower-wilt-desktop.png)

![Editorial flower lobby mobile](design/evolution/04-editorial-flower-lobby-mobile.png)

---

## 05 · Calligraphy chic (current direction)

Paper field + ink rules + one quiet leaf art panel. English product name with **花兒也謝了** as a **vertical-only** Chinese brand strip (not repeated under the English title). Plain game English; bloom meter and plant stay the miss metaphor.

### Why this direction

- **Closer to brand** — the game’s root title is **花兒也謝了**; showing that phrase ties the UI to the original name instead of a generic “orchard” costume.
- **Stronger imagery** — warm paper and near-black ink give 留白 (open space) and contrast so the plant and blooms read as the hero, instead of competing with a mint-green page.
- **Modern, not costume** — calligraphy cues (vertical title, ink bars, serif display) without festival red/gold kitsch or redundant 花 seals (花 is already in the title).
- **Clearer copy** — Host / Join, bloom costs, wilt / word-found lines stay game-plain; metaphors stay in the picture, not in every sentence.

### Lobby · desktop

![Calligraphy chic lobby desktop](design/evolution/05-calligraphy-chic-lobby-desktop.png)

### Invite · desktop

![Calligraphy chic invite desktop](design/evolution/05-calligraphy-chic-invite-desktop.png)

### Set word · desktop

![Calligraphy chic setter desktop](design/evolution/05-calligraphy-chic-setter-desktop.png)

### Guess · desktop

![Calligraphy chic play desktop](design/evolution/05-calligraphy-chic-play-desktop.png)

### Wilt · desktop

![Calligraphy chic wilt desktop](design/evolution/05-calligraphy-chic-wilt-desktop.png)

### Word found · desktop

![Calligraphy chic win desktop](design/evolution/05-calligraphy-chic-win-desktop.png)

### Lobby · mobile

![Calligraphy chic lobby mobile](design/evolution/05-calligraphy-chic-lobby-mobile.png)

### Direction notes (locked for implementation)

- **Paper field** — near-white / warm paper page; deeper leaf wash only on the art panel.
- **Bilingual brand** — Wilting Flower + vertical **花兒也謝了** only; no horizontal Chinese under the English title; no 花 chop.
- **Web-first splits** — plant/art left or right; copy and controls on the paper side.
- **Bloom meter** — six petal dots with the plant stage.
- **Plain English** — Host a room / Join with a code; miss = bloom; round end says wilted or word found.

---

## How to add the next era

1. Capture lobby + at least one in-flow screen (invite or play) at desktop; add mobile when the layout diverges.
2. Drop PNGs in [`design/evolution/`](design/evolution/) with the next `0N-` prefix.
3. Append a short section here with one sentence on what changed and why.
4. Link any sticky choices back into [`decisions.md`](decisions.md).
