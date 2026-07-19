# Appeal pass — pace, share, progression

**Date:** 2026-07-18 · **Branch:** `feature/appeal-pass` · **Status:** approved design

## Context & problem

The playground's pedagogy is strong (learning sandwich, thinking-first turn-based play, case-grounded
feedback), but it is less appealing to play than intended. Diagnosis, agreed with Roy:

1. High reading-to-deciding ratio — every decision is wrapped in paragraphs; the first decision is
   below three paragraphs of instructions.
2. No delight — verdicts are static text panels; nothing celebrates a good run.
3. Nothing social — no way to compare with the GMBA cohort or challenge a classmate.
4. Nothing persists — the hub shows identical cards forever; no completion, no personal bests.

Ranked priorities: **(1) pace & game-feel, (2) social/shareable, (3) light progression**.
Deeper/replayable game mechanics are ranked 4th and **deferred to a later branch**.

## Goals

- First decision visible without scrolling; explanation text preserved but opt-in.
- End-of-run moments that feel like winning, in the existing "Strategy Board" visual language.
- Zero-backend cohort sharing: challenge links + copyable result text.
- Quiet localStorage progression on the hub: played stamps + personal bests.
- Every change lands in the **shared layer** where possible so all nine games inherit it.

## Non-goals

- No server, accounts, or leaderboard (hard constraint: zero backend).
- No new games, no randomized/seeded scenarios, no redesign of any game's core mechanics.
- No badges, streaks, unlocks, or other grind mechanics ("no gaming the process").
- No PNG/image generation for share cards (styled DOM card + copy-text only).
- No sound.

## Design

### 1. Pace & game-feel (shared layer)

**Mission strip — `assets/js/howto.js` rewrite.** `mountHowTo({type, goal, steps, playingWell,
idea})` keeps its signature (no game needs new args) but renders a slim strip instead of a full card:

- Always visible: type-coloured edge, the one-line **goal**.
- Collapsed inside a native `<details>` ("How to play"): the numbered steps, "playing well",
  and the strategy idea. Content is demoted, never deleted.

**Feedback compression — `assets/js/ui.js` helper.** New `feedbackBlock({tone, verdict, why})`
returns a `.feedback` element with a one-line bold **verdict** (including the numbers) and the full
explanation inside a collapsed `<details class="why">` ("Why →"). Each game's move/answer feedback is
split into `{verdict, why}` when it's wired in. `quiz.js` adopts it engine-side, so quizzes split
`explain` into a short correct/incorrect line plus the existing explanation as the *why*.

**Delight moments** — CSS keyframes + tiny JS helpers, all disabled under
`prefers-reduced-motion: reduce`:

- `.stamp-in` class + `stamp(el)` helper: end-of-game verdict panels land with a rubber-stamp
  settle (scale + slight rotate) in the game's spot colour.
- `countUp(el, value, {duration})`: result numbers animate to their final value
  (`requestAnimationFrame`; instant under reduced motion). Used on score badges/result screens.
- Quiz options: correct answers get a subtle tick draw-in instead of an instant colour swap.
- Hub hero payoff matrix: the faint page-load cell reveal already sanctioned in
  `design-notes.md` § "Ideas not yet taken".

### 2. Share & challenge links — new `assets/js/share.js`

Zero-backend social via URL payloads:

- `gameId()` — slug derived from `location.pathname` (e.g. `winners-curse`).
- `mountShare(mount, {emoji, title, label, score, max})` — renders on end screens: an on-brand
  result card (game, verdict label, score) + a **"Copy challenge"** button that copies a chat-ready
  line, e.g. `⚖️ Stuck in the Middle — Committed cost leader, wedge 31. Beat my read: <url>#c=…`.
- Payload: `#c=` + base64url JSON `{v:1, g, l, s, m}` (version, game id, label, score, max).
- `readChallenge()` — parses the hash on load; on a valid payload for this game, a dismissible
  **challenge banner** appears under the topbar: "🎯 A classmate finished as *Committed cost
  leader* — beat their read." When the player finishes, their result is compared against the
  payload ("You beat the challenge" / "Their read stands"). Comparison rule: when `m` (max) is
  present, compare `s/m`; when absent (money/profit results), compare raw `s`. Ties go to the
  challenger.
- Copy uses `navigator.clipboard` with a select-the-text fallback.

**Per-game result moments** (where `mountShare` + `recordResult` hook in — each game's existing
verdict/end screen, no mechanics changed):

| Game | Result moment | score/max | label |
|---|---|---|---|
| Five Forces | challenge verdict | caseScore/40 | verdict tier |
| Price War | mystery-rival guess | speed: 100 − probing rounds, misread 0 (no max) | "Identified <rival> in N rounds" / "Misread the rival" |
| VRIO Scenarios | quiz results (via `quiz.js` `onFinish`) | score/10 | verdict tier |
| Stuck in the Middle | 8-quarter verdict | wedge | verdict title |
| Portfolio Architect | end verdict | score/MAXPTS | verdict title |
| Winner's Curse | end verdict | final acquirer value (no max) | verdict title |
| Go Global | end verdict | score/MAXPTS | verdict title |
| Platform Wars | end verdict | final profit £m (no max) | verdict title |
| Strategy Compass | end verdict | score/MAXPTS | verdict title |

(`quiz.js` gains the hook engine-side, so any future quiz gets sharing for free.)

### 3. Light progression — new `assets/js/progress.js`

- Storage: `localStorage["strategy.progress.v1"]` →
  `{ [gameId]: { plays, at, best: {score, max, label} } }`. Best = highest `score/max`
  (or most recent label for unscored results).
- `recordResult(gameId, {score, max, label})` called at each game's result moment (same hook as
  share). `getProgress()` read by the hub.
- Hub (`hub.js`): played cards get one quiet mono line — `✓ played · best 8/10` — and the hero meta
  becomes `9 games · N played`. No other visual noise.
- localStorage unavailable (private mode) → all progression silently no-ops.

### 4. Error handling

- Challenge hash: malformed base64/JSON, wrong version, or wrong game id → ignored, no banner,
  no console noise.
- Clipboard write failure → fallback selects the text for manual copy.
- `localStorage` get/set wrapped in try/catch; failures no-op.
- Nothing new fetches over the network; behaviour over `file://` degrades exactly as today.

### 5. Files touched

| Area | Files |
|---|---|
| Shared engines | `howto.js` (strip), `ui.js` (`feedbackBlock`, `countUp`, `stamp`), `quiz.js` (compressed feedback, count-up, share/progress hooks), `hub.js` (progress stamps, meta) |
| New modules | `assets/js/share.js`, `assets/js/progress.js` |
| Styling | `theme.css` (mission strip, feedback details, stamp/count-up/tick/hero keyframes, share card, challenge banner, hub stamps — all reduced-motion-gated) |
| Hub | `index.html` (hero reveal hook) |
| Games (light pass ×9) | split feedback into `{verdict, why}`, mount share + record result at the verdict |
| Template & docs | `templates/game-template/*`, `docs/DESIGN.md`, `docs/ADDING-A-GAME.md`, `docs/design-notes.md`, `README.md` |

### 6. Verification (manual — zero-build repo, no test framework)

1. `python3 -m http.server 8000`; play all nine games end-to-end in Chrome.
2. Challenge link round-trip: finish a game → copy challenge → open in a fresh tab → banner shows →
   finish → comparison renders.
3. Hub before/after: stamps + meta count appear after playing; clear localStorage → clean hub.
4. Reduced-motion emulation: no stamp/count-up/reveal animation.
5. Mobile width (~390px): strip, banner, share card, hub stamps all legible.
6. Before/after screenshots for the PR (matching the repo's existing screenshot convention).
