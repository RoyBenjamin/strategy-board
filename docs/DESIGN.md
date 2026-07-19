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
- **Every game is sandwiched in a learning wrapper.** A **mission strip** at the top (`mountHowTo()`
  from `howto.js`): the one-line goal is always visible, with the 3–4 steps, what good play looks
  like, and the strategy idea to watch for collapsed inside a `<details>` "How to play" — content
  demoted, not deleted, so returning players aren't re-reading a wall of text. A **debrief panel** at
  the bottom (`🎓 What this teaches` + `🧭 Take it to class` reflection questions) closes the loop.
  Priming what to notice before play, and forcing transfer to real cases after it, is what turns a
  game run into a strategy lesson.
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
  js/ui.js              DOM helpers, sliders, bars, formatting, feedback + animation
  js/howto.js           the mission strip every game mounts up top
  js/sim.js             clamp/lerp + dependency-free LineChart for simulations
  js/quiz.js            scenario/quiz engine
  js/results-core.js    pure logic for challenge links + progress (unit-tested)
  js/share.js           zero-backend result sharing + challenge banners
  js/progress.js        localStorage play history + personal bests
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
  `.set(v)` for presets), `bar()`, `fmt()`, `scoreColor()`. Used by every game. Also carries the
  compressed-feedback trio: `feedbackBlock({tone, verdict, why})` (one bold verdict line + a collapsed
  "Why?" details), `countUp(node, value, {format})` (animates a number up to its final value), and
  `stamp(node)` (a rubber-stamp settle for verdict panels). All animation respects
  `prefers-reduced-motion` — instant instead of animated.
- **`howto.js`** — `mountHowTo({type, goal, steps, playingWell, idea})`. Mounts the mission strip
  after the `.topbar`: the goal renders always-visible, the rest collapses inside a `<details>` "How
  to play"; steps accept inline HTML for `.kbd` key hints.
- **`sim.js`** — `clamp`, `lerp`, and `LineChart` (a small canvas chart, no external lib). Use for
  decision simulations that plot something over rounds/time.
- **`quiz.js`** — `runQuiz(mount, questions, { share: { emoji, title } })`. Feed an array of `{prompt, options, answer, explain}`
  (plus an optional `tag` per question — when present, the results screen adds a per-tag breakdown
  and names the weakest topic). When `share` is passed, the engine handles `initChallenge`, `recordResult` and `mountShare` on the results screen itself. Handles rendering, scoring, feedback and a results screen.
- **`results-core.js`** — pure logic, no DOM/storage/network: `gameIdFromPath(pathname)`,
  `encodeChallenge`/`decodeChallenge` (versioned `{v:1, g, l, s, m?}` payload, base64url), `beats(a, b)`
  and `bestOf(a, b)` (ties go to the challenger / the earlier achievement). Unit-tested.
- **`share.js`** — `initChallenge()` shows a dismissible banner when the URL hash carries a challenge
  for the current game; `mountShare(mount, {emoji, title, label, score, max?, display?})` renders the
  end-of-run share card with a "Copy challenge" button.
- **`progress.js`** — `recordResult(gameId, {score, max?, label, display?})` upserts a play count and
  personal best into `localStorage`; `getProgress()` reads it back for the hub.

## Results, sharing & progression
Zero-backend on purpose — no accounts, no server, everything lives in the URL or `localStorage`.

- **Challenge payload:** `{v:1, g, l, s, m?}` — schema version, game id (the game's folder name),
  the result label, the score, and an optional max. It's JSON-stringified and base64url-encoded into
  the URL hash as `#c=<token>`; `share.js` builds it, `initChallenge()` decodes and shows a banner
  when the hash matches the current game.
- **Comparison:** when `m` is present and positive, compare `s/m` on both sides; otherwise compare raw `s`. **Ties
  go to the challenger** — you have to strictly beat their read, not match it (`beats()` in
  `results-core.js`).
- **Progress:** `recordResult()` upserts `{plays, at, best:{s, m?, l, d?}}` per game under the
  `strategy.progress.v1` `localStorage` key. It silently no-ops when storage is unavailable (private
  mode, `file://`, disabled) — progression is a nicety, never a dependency.
- **Untrusted-string rule:** challenge payload strings (label) arrive from the URL and must
  never be trusted as markup — render them as **text nodes only**, never via `el(..., {html: ...})` or
  `innerHTML`.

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

## Testing
The pure logic — `results-core.js`, and `progress.js` with a fake `localStorage` injected in — is
unit-tested with Node's built-in test runner. No npm, no package.json. From the repo root
(Node ≥22.7):
```bash
node --test
```
That auto-discovers everything under `tests/`. Everything DOM-shaped — rendering, real `localStorage`,
clipboard, animation — is UI and gets verified by hand in the browser, not covered by tests.
