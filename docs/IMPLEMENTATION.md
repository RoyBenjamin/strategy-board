# 🏗️ Strategy Games — Build Job Instructions (one job, all games)

This is the single brief for **one build job** that implements **every game** in this spec pack. Do not run a separate job per game — run once, build them all, in the order below.

> **This is an implementation brief, not a spec.** The specs are the `SPEC.md` files under `sessions/`. Build to those. Do not edit the specs.

---

## 0. Mission
Turn each `sessions/<session>/<game>/SPEC.md` in this pack into a playable game inside the existing **Strategy Games Playground** repo, matching its conventions exactly, and register each on the hub via `games.json`. Every game must teach its strategy framework through *engaging, arcade-flavoured* play — not dry forms.

## 1. Hard constraints (non-negotiable)
- **No AI. No LLMs. No API keys. No third-party services. No network calls of any kind.** All "opponents"/"rivals" are simple local heuristics using `Math.random()`. Everything runs offline.
- **No build step, no framework, no npm, no bundler.** Vanilla **HTML + CSS + ES modules** only.
- **No new runtime dependencies.** The only pre-existing external is the Google Fonts `@import` in `theme.css` (it already has system fallbacks). Do **not** add more. If a game must work with zero network, it still does — fonts just fall back.
- **Reuse the shared engines and design tokens.** Don't reinvent sliders, charts, quizzes, colours, or fonts.
- **Sound is optional and OFF by default** (see arcade engine spec). Generate any sound with the WebAudio API (oscillator beeps) — **never** ship audio files or load them remotely.
- **Accessibility:** visible keyboard focus, full keyboard playability for arcade games, honour `prefers-reduced-motion`, and provide a pause.

## 2. Repo conventions (recap)
```
index.html            hub — renders cards from games.json (NEVER hand-edit to add a game)
games.json            manifest of sessions + games
assets/css/theme.css  design tokens + utility classes
assets/js/ui.js       $ $$ el fmt cssVar scoreColor slider bar
assets/js/sim.js      clamp lerp LineChart
assets/js/quiz.js     runQuiz
assets/js/arcade.js   (NEW — build per engine-specs/arcade.js.SPEC.md before the arcade games)
templates/game-template/   copy this to start a game
sessions/session-NN-topic/<game>/   index.html · game.js · SPEC.md
```
- Games sit **three folders deep**, so reference assets with `../../../assets/...`.
- The hub is **data-driven**: a game appears only when added to `games.json`.
- Game **type → spot colour**: `framework` = viridian (`--framework`), `simulation` = vermilion (`--simulation`), `quiz` = cobalt (`--quiz`). Arcade games use `simulation` unless the spec says otherwise.

## 3. Engine API reference (use these — verified against the repo)
From `ui.js`:
- `$(sel, root=document)`, `$$(sel, root=document)`
- `el(tag, attrs={}, children=[])` — `attrs`: `class`, `html` (innerHTML), `on<Event>` (function), anything else → `setAttribute`. `children`: string or node, or array.
- `fmt(n, {money=false, dp=0})` → en-GB grouped string; `money:true` prefixes `£`.
- `cssVar('--name')` → resolved token value (falls back to `#888`).
- `scoreColor(pct)` → `--good` (≥66), `--warn` (≥33), `--bad` (else).
- `slider(parent, {label,min=0,max=100,value=50,step=1,suffix='',onInput})` → returns a `read()` getter.
- `bar(parent)` → returns `update(pct)` (0–100; colour auto via `scoreColor`).

From `sim.js`:
- `clamp(x, lo, hi)`, `lerp(a, b, t)`
- `new LineChart(canvas, {series:[{name,color}], yLabel='', animate=true})`; `.push([v0, v1, ...])` (one value per series per round); `.reset()`. Reads `--rule/--muted/--ink` itself; pass series colours from `cssVar(...)`.

From `quiz.js`:
- `runQuiz(mount, questions, {onFinish})`; question = `{prompt, options:[...], answer:<index>, explain:'...'}`. Renders one at a time, scores, shows a `.score-badge` result with retry.

Design tokens (in `theme.css`): `--paper/-2/-3`, `--ink/-soft`, `--muted`, `--rule/-2`, `--grid/-major`, `--framework`, `--simulation`, `--quiz`, `--good/--warn/--bad`, `--radius`, fonts `--display/--prose/--mono`. Utility classes: `.wrap`, `.panel`, `.row`, `.col`, `.topbar`, `.brand`, `.crumbs`, `.btn` (`.primary`/`.ghost`), `.score-badge` (`.num`/`.lbl`), `.note`, `.muted`, `.center`, `.slider-field`, `.bar`, `.q-option`, `.feedback`, `.kbd`, `hr.sep`.

## 4. The standard game shell (copy this structure)
Every game's `index.html` follows the existing pattern (see `sessions/session-03-competitive-dynamics/price-war/index.html`):
```html
<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>EMOJI Game Name</title>
  <link rel="stylesheet" href="../../../assets/css/theme.css" />
</head><body class="game-shell">
  <div class="wrap">
    <div class="topbar">
      <span class="brand">EMOJI Game Name</span>
      <span class="crumbs"><a href="../../../index.html">← Board</a> · SNN · Type</span>
    </div>
    <div class="panel"> … game mounts here … </div>
    <div class="panel"> … a short "What you just learned" debrief tying play back to the framework … </div>
  </div>
  <script type="module" src="game.js"></script>
</body></html>
```
Each game **must** end with a one-paragraph debrief panel that names the framework and the insight (the spec's "What good strategy looks like").

## 5. Per-game build loop (run for each SPEC.md)
1. **Read the SPEC.md.** Treat its Model section as the source of truth for formulas/scoring.
2. **Copy `templates/game-template/`** into the game's folder (paths already in this pack); keep `SPEC.md`.
3. **Build `game.js`** implementing the Model with the shared engines; import only what you need. Keep all maths local and deterministic-where-specified.
4. **Wire `index.html`** — title, breadcrumb (`SNN · Type`), intro copy, mount points, and the debrief panel. Keep `../../../` asset paths.
5. **Register on the hub** — add the spec's `games.json` entry under the right session number; set `status:"ready"`.
6. **Self-check against §7 acceptance criteria.**

## 6. Build order (validate the risky thing first)
1. **`assets/js/arcade.js`** — build the shared arcade engine from `engine-specs/arcade.js.SPEC.md`.
2. **S5 · Margin Invaders** — the **arcade trial**. Build it, play it, confirm the loop/feel is good *before* investing in the other real-time games. This is the experiment the client asked for.
3. If the trial lands: **S9 · Platform Pac-Maze** and **S10 · Scenario Storm** (also real-time; each spec has a turn-based fallback if real-time proves fiddly).
4. **S6 · Portfolio Tetris**, **S8 · Trade Routes** — grid/lane games on the arcade engine or DOM.
5. **S7 · Winner's Curse** — simulation on `LineChart` (no arcade engine needed).

## 7. Definition of done (every game)
- Appears on the hub from `games.json` with a working **Play ▶**.
- Loads and plays with **no console errors**, online or offline (`file://` for games; the hub needs a local server only because it fetches `games.json`).
- Behaviour matches the SPEC's Model/scoring; the win/lose feedback is clear.
- Mouse **and** keyboard work; arcade games are fully keyboard-playable and **pausable**.
- Honours `prefers-reduced-motion`; sound defaults **off**; visible focus rings.
- Responsive down to a narrow laptop window; no horizontal scroll.
- Ends with the framework **debrief** panel.
- No network requests beyond the existing font `@import`.

## 8. Engagement bar (so games aren't dry)
Each game must have: a **score** and an end-state (win/lose/verdict), escalating challenge, an **80s/90s arcade reference** carried through name + visual skin (within "The Strategy Board" design system — retro feel via the mono font, spot colours, scanline/grid accents; not a different theme), and a tight feedback loop where a *strategy insight*, not twitch reflexes alone, is what makes you win. The retro skin is flavour; the framework is the point.

## 9. Guardrails (don't)
- Don't edit any `SPEC.md`. Don't hand-edit the hub HTML to add games. Don't add dependencies or a build step. Don't introduce AI or any network call. Don't deepen folder nesting (keeps `../../../` valid). One game per folder.
