# 🧱 Design & conventions

How the playground fits together, so every game stays consistent and easy to add.

## Visual identity — "The Strategy Board"
The look is grounded in strategy's own native artifact: the **grid** (2×2 matrices, payoff tables).
Everything sits on a cool drafting-paper field with a faint graph grid; sessions are **coordinates**
(S02…S10) in a left gutter; the hub hero is a 2×2 payoff matrix that argues the playground's thesis.

All design tokens are CSS custom properties at the top of `assets/css/theme.css` — restyle there, not
in components.

- **Palette:** `--paper` (drafting paper, deliberately cool — not cream), `--ink` (blue-black),
  `--rule` (hairlines). Three **print spot colours encode game type** and are reused everywhere
  (card top-edge, type label, breadcrumb): `--framework` (viridian), `--simulation` (vermilion),
  `--quiz` (cobalt). Analytic readouts use `--good/--warn/--bad`.
- **Type:** `--display` = Archivo (heavy grotesque, headings/wordmark) · `--prose` = Newsreader
  (serif body & quiz text) · `--mono` = IBM Plex Mono (coordinates, labels, scores, buttons).
  Loaded once via `@import` in `theme.css`, with system fallbacks.
- **Signature:** the hero payoff matrix (`.payoff` in `index.html`). Spend boldness here; keep the
  rest quiet (hairline rules, ~3px radius, ink buttons).
- **Theme-aware canvas:** `sim.js` `LineChart` reads `--rule/--muted/--ink` via `cssVar()`, and games
  pass series colours from CSS vars — so the charts/scores follow the palette automatically.

To keep a new game on-brand, lean on the shared classes (`.panel`, `.score-badge`, `.slider-field`,
`.q-option`, `.btn`) and the `--mono` voice for any labels/numbers.

## Principles
- **Zero build, zero framework.** Plain HTML + CSS + ES modules. No npm, no bundler. A game is just
  static files you can open in a browser or host on GitHub Pages.
- **One folder per session** under `sessions/`, named `session-NN-short-topic/`.
- **Games live inside a session folder**, each in its own subfolder (a session can have several).
- **The hub is data-driven.** `index.html` renders cards from `games.json` — you never hand-edit the
  landing page HTML to add a game.
- **Shared engines, not copy-paste.** Common logic lives in `assets/js/`; games import what they need.
- **Every game is sandwiched in a learning wrapper.** A short **"How to play" card** at the top
  (`mountHowTo()` from `howto.js`: goal · 3–4 steps · what good play looks like · the strategy idea
  to watch for) and a **debrief panel** at the bottom (`🎓 What this teaches` + `🧭 Take it to class`
  reflection questions). Priming what to notice before play, and forcing transfer to real cases after
  it, is what turns a game run into a strategy lesson.
- **Thinking-first, turn-based play.** Games test judgement, not reflexes: the player reads evidence
  or a situation, makes a strategic call, and gets scored, explained feedback grounded in the
  session's cases. No real-time/twitch mechanics — an earlier arcade generation (Space Invaders /
  Tetris / Frogger / Pac-Man / Asteroids homages) was replaced because reflex play crowded out the
  strategy thinking.

## Folder layout
```
index.html              hub page (renders games.json)
games.json              manifest of sessions + games
assets/
  css/theme.css         shared styles + utility classes
  js/ui.js              DOM helpers, sliders, bars, formatting
  js/howto.js           the "How to play" card every game mounts up top
  js/sim.js             clamp/lerp + dependency-free LineChart for simulations
  js/quiz.js            scenario/quiz engine
  js/hub.js             renders the landing page
templates/
  SPEC-template.md      blank spec to copy
  game-template/        boilerplate game to copy
sessions/
  session-NN-topic/
    README.md
    <game>/
      index.html  game.js  SPEC.md
docs/                   this file + ADDING-A-GAME.md
```

## `games.json` schema
```jsonc
{
  "sessions": [
    {
      "number": 2,                 // session number
      "title": "Competitive analysis: the traditional view",
      "games": [
        {
          "title": "Five Forces Analyzer",
          "emoji": "🎯",
          "type": "framework",     // framework | simulation | quiz
          "description": "One line shown on the card.",
          "path": "sessions/session-02-competitive-analysis/five-forces/index.html",
          "status": "ready"        // ready = playable; "planned" or missing path = coming-soon card
        }
      ]
    }
  ]
}
```
A session with an empty `games: []` array automatically shows a "coming soon" card.

## The shared engines
- **`ui.js`** — `$ / $$` selectors, `el()` element builder, `slider()` (the returned getter also has
  `.set(v)` for presets), `bar()`, `fmt()`, `scoreColor()`. Used by every game.
- **`howto.js`** — `mountHowTo({type, goal, steps, playingWell, idea})`. Inserts the standard
  instructions card after the `.topbar`; steps accept inline HTML for `.kbd` key hints.
- **`sim.js`** — `clamp`, `lerp`, and `LineChart` (a small canvas chart, no external lib). Use for
  decision simulations that plot something over rounds/time.
- **`quiz.js`** — `runQuiz(mount, questions)`. Feed an array of `{prompt, options, answer, explain}`
  (plus an optional `tag` per question — when present, the results screen adds a per-tag breakdown
  and names the weakest topic). Handles rendering, scoring, feedback and a results screen.

## Path depth gotcha
Games sit three levels deep (`sessions/<session>/<game>/`), so they reference shared assets with
`../../../assets/...`. If you nest a game differently, fix the depth.

## Running locally
ES modules + `fetch` need a server (not `file://`). From the repo root:
```bash
python3 -m http.server 8000
# open http://localhost:8000
```
Individual games (sliders/quiz) also work via `file://`; only the **hub** needs the server because it
fetches `games.json`.
