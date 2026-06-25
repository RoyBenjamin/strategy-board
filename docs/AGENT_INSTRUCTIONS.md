# 🤖 Build Agent — Hand-off Instructions

You are the build agent for the **Strategy Games Playground**. Your job: implement the planned games (sessions 5–10) into this repo, to spec, and register them on the hub. Build them; do not redesign them.

## Read these first (authoritative, in order)
1. **`docs/IMPLEMENTATION.md`** — the master build brief: hard constraints, the verified engine API reference, the standard game shell, the per-game build loop, build order, and the definition of done. **Follow it exactly.**
2. **`docs/arcade.js.SPEC.md`** — spec for the shared canvas/game-loop engine you will build first.
3. The **`SPEC.md`** in each game folder under `sessions/session-0X-…/<game>/`. The **Model** section in each is the source of truth for formulas/scoring.
4. Mimic the three existing, working games for structure/voice: `sessions/session-02-competitive-analysis/five-forces` (framework), `…/session-03-…/price-war` (simulation + `LineChart`), `…/session-04-…/vrio-quiz` (quiz).

## Environment / how to test
- Pure static site, **no build step**. To run the hub: `python3 -m http.server 8000` from the repo root, open `http://localhost:8000`. Individual games also open via `file://`.
- After adding a game to `games.json`, confirm its card appears and **Play ▶** works.

## Hard constraints (do not violate)
- **No AI, no LLMs, no API keys, no third-party services, no network calls.** Opponents/rivals are local heuristics using `Math.random()`. Everything runs offline.
- **Vanilla HTML + CSS + ES modules only.** No npm, no framework, no bundler, no new dependencies. (The single pre-existing Google Fonts `@import` in `theme.css` stays; add nothing else.)
- Reuse the shared engines (`ui.js`, `sim.js`, `quiz.js`) and the new `arcade.js`, plus the `theme.css` tokens/classes. Keep asset paths `../../../`.
- Sound (if any) via WebAudio only, **off by default**. Keyboard-playable, pausable, `prefers-reduced-motion` honoured, visible focus.

## Order of work
1. Build **`assets/js/arcade.js`** from its spec.
2. Build **S5 · 👾 Margin Invaders** (the arcade trial). Self-test it, then **stop and report for review** — this validates whether the real-time arcade approach teaches well before you invest in the rest.
3. After sign-off: **S9 · Pac-Maze** and **S10 · Scenario Storm** (real-time; each spec has a turn-based fallback — use it if real-time gets fiddly).
4. **S6 · Portfolio Tetris**, **S8 · Trade Routes**.
5. **S7 · Winner's Curse** (no arcade engine; uses `LineChart`).

## Per-game checklist
- [ ] Copy `templates/game-template/` into the game folder (keep its `SPEC.md`).
- [ ] Implement `game.js` to the SPEC's Model using shared engines.
- [ ] Wire `index.html`: title, breadcrumb `SNN · Type`, intro, mount points, and a closing **"What you just learned"** debrief panel naming the framework + insight.
- [ ] Add the game's `games.json` entry (it's at the bottom of each SPEC) under the right session; `status:"ready"`.
- [ ] Verify: appears on hub, plays, **no console errors**, offline-ok, matches the Model, keyboard + pause + reduced-motion, responsive.

## Deliverables
- One coherent change per game (commit/PR), each updating `games.json` and adding the game's `index.html` + `game.js`. Keep `SPEC.md` files unchanged.
- A short note per game on any deviation from spec and why.

## Guardrails
- Don't edit the `SPEC.md` files or hand-edit the hub HTML. Don't add dependencies, a build step, AI, or any network call. Don't deepen folder nesting (keeps `../../../` valid). One game per folder.
- If a spec is ambiguous, follow its **Model** section and the conventions in `docs/IMPLEMENTATION.md`; do **not** expand scope. If genuinely blocked, stop and ask.

## Optional reference (not required to build)
The repo owner has scraped course notes under the project folder `Course Content (Insendi)/` (outside this repo). Useful **only** for getting debrief copy and case flavour right (e.g. Sky Airline vs JetSMART, Ferrero hazelnuts, Microsoft–Activision, Zara). It is the instructor's own course material — use it as local reference, **do not commit it verbatim into this repo**. The `SPEC.md` files already contain everything you need to build.
