# 🧱 Design & conventions

How the playground fits together, so every game stays consistent and easy to add.

## Principles
- **Zero build, zero framework.** Plain HTML + CSS + ES modules. No npm, no bundler. A game is just
  static files you can open in a browser or host on GitHub Pages.
- **One folder per session** under `sessions/`, named `session-NN-short-topic/`.
- **Games live inside a session folder**, each in its own subfolder (a session can have several).
- **The hub is data-driven.** `index.html` renders cards from `games.json` — you never hand-edit the
  landing page HTML to add a game.
- **Shared engines, not copy-paste.** Common logic lives in `assets/js/`; games import what they need.

## Folder layout
```
index.html              hub page (renders games.json)
games.json              manifest of sessions + games
assets/
  css/theme.css         shared styles + utility classes
  js/ui.js              DOM helpers, sliders, bars, formatting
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
- **`ui.js`** — `$ / $$` selectors, `el()` element builder, `slider()`, `bar()`, `fmt()`,
  `scoreColor()`. Used by every game.
- **`sim.js`** — `clamp`, `lerp`, and `LineChart` (a small canvas chart, no external lib). Use for
  decision simulations that plot something over rounds/time.
- **`quiz.js`** — `runQuiz(mount, questions)`. Feed an array of `{prompt, options, answer, explain}`.
  Handles rendering, scoring, feedback and a results screen.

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
