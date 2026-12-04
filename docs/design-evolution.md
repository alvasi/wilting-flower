# Design evolution

Visual history of Wilting Flower’s UI. Each era keeps a few screenshots so we can see how the product look changed — not just what we decided in [`decisions.md`](decisions.md).

Approved next look (era 04) is **editorial orchard / flower-led**, web-first. Implementation should match those frames unless this doc is updated first.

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

## 04 · Editorial flower (approved prototype)

Magazine pacing on desktop: split art panels, ink-forward CTAs, bloom meter, flower language (orchard / petal code / gardener / replant). Mobile is the same system compressed.

### Lobby · desktop

![Editorial flower lobby desktop](design/evolution/04-editorial-flower-lobby-desktop.png)

### Invite · desktop

![Editorial flower invite desktop](design/evolution/04-editorial-flower-invite-desktop.png)

### Guess · desktop

![Editorial flower play desktop](design/evolution/04-editorial-flower-play-desktop.png)

### Wilt ceremony · desktop

![Editorial flower wilt desktop](design/evolution/04-editorial-flower-wilt-desktop.png)

### Lobby · mobile

![Editorial flower lobby mobile](design/evolution/04-editorial-flower-lobby-mobile.png)

### Direction notes (locked for implementation)

- **Web-first layouts** — desktop uses split plant/copy compositions; mobile stacks the same hierarchy.
- **Bloom meter** — six petal dots are the miss UI alongside the plant stage.
- **Flower copy** — open the orchard, petal code, tend the blooms, wilt, replant.
- **Quiet chrome** — square rules, ink bars for primary actions, almost no pill clutter.

---

## How to add the next era

1. Capture lobby + at least one in-flow screen (invite or play) at desktop; add mobile when the layout diverges.
2. Drop PNGs in [`design/evolution/`](design/evolution/) with the next `0N-` prefix.
3. Append a short section here with one sentence on what changed and why.
4. Link any sticky choices back into [`decisions.md`](decisions.md).
