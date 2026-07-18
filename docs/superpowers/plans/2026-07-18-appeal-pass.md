# Appeal Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the strategy playground feel like games — fast first decision, delight on verdicts, zero-backend cohort challenge links, quiet localStorage progression on the hub.

**Architecture:** All behaviour lands in the shared layer (`assets/js/`, `assets/css/theme.css`) so all nine games inherit it; each game then gets a light wiring pass (compressed `{verdict, why}` feedback + share/progress hooks at its existing end screen). Pure logic (challenge payload codec, result comparison, progress store) lives in new dependency-free modules unit-tested with Node's built-in test runner.

**Tech Stack:** Vanilla HTML/CSS/ES modules (no build, no npm, no backend). Unit tests: `node --test` (Node v26.5.0 installed; needs ≥22.7 for ESM syntax detection in `.js` files — no `package.json` required or wanted).

**Spec:** `docs/superpowers/specs/2026-07-18-appeal-pass-design.md` (approved).

## Global Constraints

- Branch: `feature/appeal-pass`. Commit per task. **Do not push** unless Roy asks.
- Zero build, zero framework, zero backend, no npm packages, no `package.json`.
- All animation must be disabled under `prefers-reduced-motion: reduce`. CSS animations are already globally killed by the existing rule in `theme.css` (`@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }`); JS-driven animation (count-up) must check `matchMedia("(prefers-reduced-motion: reduce)")` itself.
- Challenge-link payload strings come from the URL and are **untrusted**: render them only as text nodes (via `el(tag, attrs, [string])` children), never through the `html:` attribute.
- Keep the "Strategy Board" identity: mono voice for labels/numbers, type spot colours via `--type`, hairline rules, 3px radius. No new colours.
- Existing learning content (steps, explanations, debriefs) is demoted into `<details>`, never deleted.
- localStorage key: `strategy.progress.v1`. Challenge hash: `#c=<base64url>` of `{v:1, g, l, s, m?}`.
- Games sit three levels deep: shared assets are imported as `../../../assets/js/...`.
- Manual browser verification per task: server must be running — `python3 -m http.server 8000` from the repo root.

---

### Task 1: Pure results core (`results-core.js`) + unit tests

**Files:**
- Create: `assets/js/results-core.js`
- Test: `tests/results-core.test.mjs`

**Interfaces:**
- Consumes: nothing (pure, no DOM, no storage).
- Produces (used by Tasks 2, 5, 6, 7):
  - `gameIdFromPath(pathname: string): string` — `"/sessions/s07-x/winners-curse/index.html"` → `"winners-curse"` (also handles trailing slash and hub-relative `"sessions/.../index.html"`).
  - `encodeChallenge({g, l, s, m?}): string` — base64url token (no `#c=` prefix).
  - `decodeChallenge(hash: string): {v:1, g, l, s, m?} | null` — accepts `"#c=<tok>"` or `"c=<tok>"`; null on anything malformed.
  - `beats(result, challenge): boolean` — result strictly better; both shaped `{s, m?}`; when `m > 0` compare `s/m`, else raw `s`. Ties → `false` (ties go to the challenger).
  - `bestOf(a, b)` — better of two results shaped `{s, m?, l, d?}`; `a` wins ties (first achievement stands); either may be undefined.

- [ ] **Step 1: Write the failing tests**

Create `tests/results-core.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { gameIdFromPath, encodeChallenge, decodeChallenge, beats, bestOf } from "../assets/js/results-core.js";

test("gameIdFromPath strips index.html and trailing slash", () => {
  assert.equal(gameIdFromPath("/sessions/session-07-ma-and-alliances/winners-curse/index.html"), "winners-curse");
  assert.equal(gameIdFromPath("/sessions/session-04-resources-capabilities/vrio-quiz/"), "vrio-quiz");
  assert.equal(gameIdFromPath("sessions/session-02-competitive-analysis/five-forces/index.html"), "five-forces");
  assert.equal(gameIdFromPath("/"), "");
});

test("challenge payload round-trips, unicode labels included", () => {
  const p = { g: "stuck-in-the-middle", l: "Committed cost leader — wedge 31", s: 31 };
  const decoded = decodeChallenge("#c=" + encodeChallenge(p));
  assert.equal(decoded.v, 1);
  assert.equal(decoded.g, p.g);
  assert.equal(decoded.l, p.l);
  assert.equal(decoded.s, 31);
  assert.equal(decoded.m, undefined);
});

test("challenge payload round-trips with max", () => {
  const decoded = decodeChallenge("#c=" + encodeChallenge({ g: "vrio-quiz", l: "Boardroom-ready", s: 8, m: 10 }));
  assert.equal(decoded.m, 10);
});

test("decodeChallenge rejects garbage", () => {
  assert.equal(decodeChallenge(""), null);
  assert.equal(decodeChallenge("#c="), null);
  assert.equal(decodeChallenge("#c=!!!not-base64!!!"), null);
  assert.equal(decodeChallenge("#other=abc"), null);
  // valid base64url of JSON missing required fields
  const noG = encodeChallenge({ g: "x", l: "y", s: 1 }).slice(0, -4);
  assert.equal(decodeChallenge("#c=" + noG + "AAAA"), null); // corrupted tail
  assert.equal(decodeChallenge("#c=" + Buffer.from('{"v":2,"g":"x","l":"y","s":1}').toString("base64url")), null); // wrong version
  assert.equal(decodeChallenge("#c=" + Buffer.from('{"v":1,"g":"x","l":"y","s":"high"}').toString("base64url")), null); // s not a number
});

test("beats: ratio when max present, raw otherwise, ties to challenger", () => {
  assert.equal(beats({ s: 9, m: 10 }, { s: 8, m: 10 }), true);
  assert.equal(beats({ s: 8, m: 10 }, { s: 8, m: 10 }), false); // tie
  assert.equal(beats({ s: 24, m: 40 }, { s: 7, m: 10 }), false); // 0.6 < 0.7
  assert.equal(beats({ s: 31 }, { s: 12 }), true);   // raw scores (wedge/money)
  assert.equal(beats({ s: -4 }, { s: 2 }), false);
});

test("bestOf keeps the better result, first achievement wins ties", () => {
  const a = { s: 8, m: 10, l: "Solid", d: "8/10" };
  const b = { s: 9, m: 10, l: "Boardroom-ready", d: "9/10" };
  assert.equal(bestOf(a, b), b);
  assert.equal(bestOf(b, a), b);
  assert.equal(bestOf(a, { ...a, l: "later tie" }), a);
  assert.equal(bestOf(undefined, a), a);
  assert.equal(bestOf(a, undefined), a);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/`
Expected: FAIL — `Cannot find module .../assets/js/results-core.js`

- [ ] **Step 3: Write the implementation**

Create `assets/js/results-core.js`:

```js
/* ============================================================
   results-core.js — pure logic for challenge links & progress.
   No DOM, no storage, no network — unit-tested via `node --test`.

   Challenge payload (versioned): {v:1, g: gameId, l: label,
   s: score, m?: max}. Encoded base64url in the URL hash: #c=<tok>.
   ============================================================ */

/** Game id = the game's folder name. Works for page paths and games.json paths. */
export function gameIdFromPath(pathname) {
  const parts = String(pathname).split("/").filter(Boolean);
  if (parts[parts.length - 1] === "index.html") parts.pop();
  return parts[parts.length - 1] || "";
}

export function encodeChallenge({ g, l, s, m }) {
  const json = JSON.stringify({ v: 1, g, l, s, ...(m != null ? { m } : {}) });
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Parse "#c=<token>" (or "c=<token>"). Returns the payload or null — never throws. */
export function decodeChallenge(hash) {
  try {
    const match = /^#?c=([A-Za-z0-9_-]+)$/.exec(hash || "");
    if (!match) return null;
    const b64 = match[1].replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const p = JSON.parse(new TextDecoder().decode(bytes));
    if (p === null || typeof p !== "object") return null;
    if (p.v !== 1 || typeof p.g !== "string" || typeof p.l !== "string" || typeof p.s !== "number") return null;
    if (p.m != null && typeof p.m !== "number") return null;
    return p;
  } catch {
    return null;
  }
}

const norm = (r) => (r.m > 0 ? r.s / r.m : r.s);

/** Does `result` strictly beat `challenge`? Ties go to the challenger. */
export function beats(result, challenge) {
  return norm(result) > norm(challenge);
}

/** Better of two results ({s, m?, l, d?}); `a` wins ties — first achievement stands. */
export function bestOf(a, b) {
  if (!a) return b;
  if (!b) return a;
  return beats(b, a) ? b : a;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/`
Expected: all tests PASS (0 failing).

- [ ] **Step 5: Commit**

```bash
git add assets/js/results-core.js tests/results-core.test.mjs
git commit -m "Add pure results core: challenge codec, comparison, game ids"
```

---

### Task 2: Progress store (`progress.js`) + unit tests

**Files:**
- Create: `assets/js/progress.js`
- Test: `tests/progress.test.mjs`

**Interfaces:**
- Consumes: `bestOf` from `./results-core.js` (Task 1).
- Produces (used by Tasks 6, 7, 8–10):
  - `recordResult(gameId: string, {score, max?, label, display?}, storage?)` — upserts `{plays, at, best:{s, m?, l, d?}}` under the game id. Silently no-ops when storage is missing/throwing.
  - `getProgress(storage?): object` — the whole map; `{}` on any failure.
  - `storage` defaults to `localStorage`; injectable for tests (any `{getItem, setItem}`).

- [ ] **Step 1: Write the failing tests**

Create `tests/progress.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { recordResult, getProgress } from "../assets/js/progress.js";

const fakeStorage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
};

test("records a first play with best", () => {
  const s = fakeStorage();
  recordResult("vrio-quiz", { score: 7, max: 10, label: "Solid", display: "7/10" }, s);
  const p = getProgress(s)["vrio-quiz"];
  assert.equal(p.plays, 1);
  assert.deepEqual(p.best, { s: 7, m: 10, l: "Solid", d: "7/10" });
  assert.ok(p.at > 0);
});

test("increments plays and keeps the better best", () => {
  const s = fakeStorage();
  recordResult("go-global", { score: 20, max: 30, label: "Getting there", display: "20/30" }, s);
  recordResult("go-global", { score: 27, max: 30, label: "Globally fluent", display: "27/30" }, s);
  recordResult("go-global", { score: 10, max: 30, label: "Another look", display: "10/30" }, s);
  const p = getProgress(s)["go-global"];
  assert.equal(p.plays, 3);
  assert.equal(p.best.s, 27);
  assert.equal(p.best.l, "Globally fluent");
});

test("handles unmaxed (money/wedge) scores", () => {
  const s = fakeStorage();
  recordResult("winners-curse", { score: -12, label: "Serial overpayer", display: "£-12m" }, s);
  recordResult("winners-curse", { score: 31, label: "Disciplined acquirer", display: "£31m" }, s);
  assert.equal(getProgress(s)["winners-curse"].best.s, 31);
});

test("no-ops without storage and survives corrupt/throwing storage", () => {
  assert.doesNotThrow(() => recordResult("x", { score: 1, label: "y" }, null));
  assert.deepEqual(getProgress(null), {});
  const corrupt = { getItem: () => "not json{{{", setItem: () => {} };
  assert.deepEqual(getProgress(corrupt), {});
  assert.doesNotThrow(() => recordResult("x", { score: 1, label: "y" }, corrupt));
  const thrower = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); } };
  assert.deepEqual(getProgress(thrower), {});
  assert.doesNotThrow(() => recordResult("x", { score: 1, label: "y" }, thrower));
});

test("missing gameId is a no-op", () => {
  const s = fakeStorage();
  recordResult("", { score: 1, label: "y" }, s);
  assert.deepEqual(getProgress(s), {});
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/`
Expected: `progress.test.mjs` FAILS (module not found); Task 1 tests still pass.

- [ ] **Step 3: Write the implementation**

Create `assets/js/progress.js`:

```js
/* ============================================================
   progress.js — quiet localStorage progression. One key holds
   { [gameId]: {plays, at, best:{s, m?, l, d?}} }. Personal bests
   only — no badges, no streaks. Silently no-ops when storage is
   unavailable (private mode, file://, disabled).
   ============================================================ */

import { bestOf } from "./results-core.js";

const KEY = "strategy.progress.v1";

function defaultStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

function read(storage) {
  try {
    const raw = storage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data !== null && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

export function getProgress(storage = defaultStorage()) {
  if (!storage) return {};
  return read(storage);
}

export function recordResult(gameId, { score, max, label, display }, storage = defaultStorage()) {
  if (!storage || !gameId) return;
  try {
    const data = read(storage);
    const prev = data[gameId];
    const next = { s: score, ...(max != null ? { m: max } : {}), l: label, ...(display ? { d: display } : {}) };
    data[gameId] = {
      plays: ((prev && prev.plays) || 0) + 1,
      at: Date.now(),
      best: bestOf(prev && prev.best, next),
    };
    storage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* progression silently off */
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/`
Expected: all tests in both files PASS.

- [ ] **Step 5: Commit**

```bash
git add assets/js/progress.js tests/progress.test.mjs
git commit -m "Add localStorage progress store with personal bests"
```

---

### Task 3: UI helpers (`feedbackBlock`, `countUp`, `stamp`) + delight CSS

**Files:**
- Modify: `assets/js/ui.js` (append three exports at end of file)
- Modify: `assets/css/theme.css` (append a new section after the `.feedback` rules around line 384; also one addition to the quiz block)

**Interfaces:**
- Consumes: `el` (already in ui.js), CSS vars.
- Produces (used by Tasks 6, 8–10):
  - `feedbackBlock({tone: "good"|"bad"|"flat", verdict: htmlString, why?: htmlString}): HTMLElement` — `.feedback` box: bold one-line verdict + collapsed `<details class="feedback__why">` "Why?".
  - `countUp(node, value: number, {duration?, format?: (v)=>string})` — animates `node.textContent` to `format(value)`; instant under reduced motion.
  - `stamp(node): node` — adds class `stamp-in` (rubber-stamp settle animation).

- [ ] **Step 1: Append helpers to `assets/js/ui.js`**

```js
/** One-line verdict + collapsed "Why?" — the standard move/answer feedback. */
export function feedbackBlock({ tone = "flat", verdict, why }) {
  const box = el("div", { class: "feedback " + tone });
  box.appendChild(el("p", { class: "feedback__verdict", html: verdict }));
  if (why) {
    box.appendChild(el("details", { class: "feedback__why" }, [
      el("summary", {}, ["Why?"]),
      el("div", { class: "feedback__why-body", html: why }),
    ]));
  }
  return box;
}

/** Animate a number up to its final value (instant under reduced motion). */
export function countUp(node, value, { duration = 700, format = (v) => String(Math.round(v)) } = {}) {
  if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
    node.textContent = format(value);
    return;
  }
  const t0 = performance.now();
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / duration);
    node.textContent = format(value * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Land an element with a rubber-stamp settle. Returns the element. */
export function stamp(node) {
  node.classList.add("stamp-in");
  return node;
}
```

- [ ] **Step 2: Append delight CSS to `assets/css/theme.css`**

Insert directly after the `.feedback.bad` rule (line ~383), keeping the FOOTER section below:

```css
.feedback.flat { border-left-color: var(--rule); }
.feedback__verdict { margin: 0; font-size: 15.5px; line-height: 1.5; }
.feedback__why { margin-top: 8px; }
.feedback__why summary {
  cursor: pointer; font-family: var(--mono); font-size: 12px; font-weight: 600;
  letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted);
}
.feedback__why summary:hover { color: var(--ink); }
.feedback__why-body { margin-top: 8px; font-size: 15px; line-height: 1.55; color: var(--ink-soft); }

/* ---------- delight: verdict stamp + hero reveal ---------- */
@keyframes stamp-in {
  0%   { transform: scale(1.5) rotate(-6deg); opacity: 0; }
  55%  { transform: scale(0.97) rotate(1.2deg); opacity: 1; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
}
.stamp-in { animation: stamp-in 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.35) backwards; }

@keyframes cell-in { from { opacity: 0; transform: translateY(8px); } }
.payoff .cell { animation: cell-in 0.5s ease backwards; }
.payoff .cell:nth-child(1) { animation-delay: 0.05s; }
.payoff .cell:nth-child(2) { animation-delay: 0.30s; }  /* the win cell lands last-but-one beat */
.payoff .cell:nth-child(3) { animation-delay: 0.13s; }
.payoff .cell:nth-child(4) { animation-delay: 0.21s; }
```

And inside the quiz block, after `.q-option.correct` (line ~375) add:

```css
@keyframes tick-in {
  0%   { background: var(--paper-3); }
  55%  { background: rgba(14, 107, 87, 0.24); }
  100% { background: rgba(14, 107, 87, 0.10); }
}
.q-option.correct { animation: tick-in 0.4s ease; }
```

- [ ] **Step 3: Verify in browser**

With the server running, open `http://localhost:8000/` — the hero 2×2 cells should fade-rise in sequence on load. Then in DevTools → Rendering → emulate `prefers-reduced-motion: reduce`, reload: no animation. (The helpers are exercised by later tasks.)

- [ ] **Step 4: Commit**

```bash
git add assets/js/ui.js assets/css/theme.css
git commit -m "Add feedbackBlock/countUp/stamp helpers and delight CSS"
```

---

### Task 4: Mission strip (howto.js rewrite + CSS)

**Files:**
- Modify: `assets/js/howto.js` (replace the render, keep signature and insertion behaviour)
- Modify: `assets/css/theme.css` (replace the entire `.howto` block, lines ~286–314, with `.mission` styles)

**Interfaces:**
- Consumes: `el` from `./ui.js`.
- Produces: `mountHowTo({type, goal, steps, playingWell, idea, mount})` — **unchanged signature**, so no game needs edits. Renders `.mission` strip: goal always visible, everything else in `<details class="mission__how">`.

- [ ] **Step 1: Replace the body of `mountHowTo` in `assets/js/howto.js`**

Keep the file header comment (update its prose to say "mission strip: the goal stays visible; steps, playing-well and the strategy idea sit in a collapsed 'How to play'"). New function body:

```js
export function mountHowTo({ type = "", goal = "", steps = [], playingWell = "", idea = "", mount = null } = {}) {
  const typeVar =
    type === "framework" ? "--framework" :
    type === "quiz" ? "--quiz" :
    "--simulation";

  const card = el("section", { class: "mission", style: `--type: var(${typeVar})` }, [
    el("p", { class: "mission__goal" }, [
      el("span", { class: "mission__label" }, ["🎯 Mission"]),
      el("span", { html: goal }),
    ]),
    el("details", { class: "mission__how" }, [
      el("summary", {}, ["🕹️ How to play"]),
      el("ol", { class: "mission__steps" }, steps.map((s) => el("li", { html: s }))),
      playingWell
        ? el("p", { class: "mission__note" }, [el("strong", {}, ["🏆 Playing well: "]), el("span", { html: playingWell })])
        : null,
      idea
        ? el("p", { class: "mission__note" }, [el("strong", {}, ["📚 The strategy idea: "]), el("span", { html: idea })])
        : null,
    ]),
  ]);

  if (mount) {
    mount.appendChild(card);
  } else {
    const topbar = document.querySelector(".topbar");
    if (topbar) topbar.insertAdjacentElement("afterend", card);
    else document.body.prepend(card);
  }
  return card;
}
```

- [ ] **Step 2: Replace the `.howto` CSS block in `theme.css`**

Delete the block from the `/* ---------- how-to-play card ... */` comment through `.howto__note strong { ... }` and put in its place:

```css
/* ---------- mission strip (mounted by assets/js/howto.js) ----------
   The goal is always visible; steps + the strategy idea live in a
   collapsed "How to play" so the first decision is above the fold. */
.mission {
  background: var(--paper-2);
  border: 1px solid var(--rule);
  border-left: 4px solid var(--type, var(--ink));
  border-radius: var(--radius);
  padding: 12px 18px;
  margin: 18px 0;
}
.mission__goal {
  margin: 0;
  font-family: var(--display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.35;
}
.mission__label {
  font-family: var(--mono); font-size: 11px; font-weight: 600;
  letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--type, var(--muted));
  margin-right: 10px; white-space: nowrap;
}
.mission__how { margin-top: 6px; }
.mission__how summary {
  cursor: pointer; display: inline-block;
  font-family: var(--mono); font-size: 12px; font-weight: 600;
  letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted);
}
.mission__how summary:hover { color: var(--ink); }
.mission__how[open] { padding-bottom: 6px; }
.mission__steps {
  list-style: none; counter-reset: step;
  margin: 12px 0 0; padding: 0;
  display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 10px 22px;
}
.mission__steps li {
  counter-increment: step;
  position: relative; padding-left: 30px;
  font-size: 15px; line-height: 1.45; color: var(--ink-soft);
}
.mission__steps li::before {
  content: "0" counter(step);
  position: absolute; left: 0; top: 2px;
  font-family: var(--mono); font-size: 11.5px; font-weight: 600;
  color: var(--type, var(--muted)); letter-spacing: 0.04em;
}
.mission__steps .kbd { font-size: 11.5px; padding: 0 5px; }
.mission__note { margin: 10px 0 0; font-size: 14.5px; line-height: 1.5; color: var(--ink-soft); }
.mission__note strong { font-family: var(--display); font-size: 13.5px; color: var(--ink); }
```

- [ ] **Step 3: Verify in browser**

Open `http://localhost:8000/sessions/session-05-cost-and-differentiation/stuck-in-the-middle/index.html`:
- Goal reads as one line under the topbar; "How to play" is collapsed; expanding shows steps + notes.
- The Q1 event and its four moves are visible without scrolling on a laptop viewport (~1280×800).
Check one game of each type (a quiz and a framework too) for the strip colour.

- [ ] **Step 4: Commit**

```bash
git add assets/js/howto.js assets/css/theme.css
git commit -m "Collapse the how-to card into a mission strip"
```

---

### Task 5: Share module (`share.js`) + CSS

**Files:**
- Create: `assets/js/share.js`
- Modify: `assets/css/theme.css` (append after the delight CSS from Task 3)

**Interfaces:**
- Consumes: `el` (ui.js); `encodeChallenge, decodeChallenge, beats, gameIdFromPath` (results-core, Task 1).
- Produces (used by Tasks 6, 8–10):
  - `initChallenge(): payload | null` — call once at page load, after `mountHowTo`. Parses `location.hash`; if the payload's `g` matches this page's game id, inserts a dismissible `.challenge-banner` after `.topbar` and remembers the payload. Otherwise does nothing.
  - `mountShare(mount, {emoji, title, label, score, max?, display?})` — appends a `.share-card` result card with a "📋 Copy challenge" button. If a challenge was active, prepends the beat/stand comparison line. Copy failure falls back to a visible selectable input.

- [ ] **Step 1: Create `assets/js/share.js`**

```js
/* ============================================================
   share.js — zero-backend result sharing + challenge links.

   A finished run becomes a chat-ready line + URL whose hash
   carries {v:1, g, l, s, m?} (see results-core.js). Opening
   that link shows a banner; finishing the game compares runs.

   SECURITY: payload strings arrive from the URL — render them
   as text nodes only, never via innerHTML.
   ============================================================ */

import { el } from "./ui.js";
import { encodeChallenge, decodeChallenge, beats, gameIdFromPath } from "./results-core.js";

let activeChallenge = null;

/** Call once on page load. Shows the challenge banner when the URL carries one. */
export function initChallenge() {
  const p = decodeChallenge(location.hash);
  if (!p || p.g !== gameIdFromPath(location.pathname)) return null;
  activeChallenge = p;
  const banner = el("aside", { class: "challenge-banner", role: "note" }, [
    el("span", { class: "challenge-banner__icon" }, ["🎯"]),
    el("p", { class: "challenge-banner__text" }, [
      "A classmate finished with ",
      el("strong", {}, [p.l]),                       // text node — untrusted
      p.m != null ? ` (${p.s}/${p.m})` : "",
      " — beat their read.",
    ]),
    el("button", {
      class: "challenge-banner__x", "aria-label": "Dismiss challenge",
      onclick: () => banner.remove(),
    }, ["×"]),
  ]);
  const topbar = document.querySelector(".topbar");
  if (topbar) topbar.insertAdjacentElement("afterend", banner);
  else document.body.prepend(banner);
  return p;
}

function challengeLine(result) {
  const won = beats({ s: result.score, m: result.max }, activeChallenge);
  const theirs = activeChallenge.m != null ? `${activeChallenge.s}/${activeChallenge.m}` : String(activeChallenge.s);
  return el("p", { class: "share-card__vs " + (won ? "good" : "bad") }, [
    won ? "🏁 You beat the challenge — they had " : "🏁 Their read stands — they had ",
    el("strong", {}, [activeChallenge.l]),           // text node — untrusted
    ` (${theirs}).`,
  ]);
}

/** Mount the end-of-run share card. */
export function mountShare(mount, { emoji, title, label, score, max, display }) {
  const g = gameIdFromPath(location.pathname);
  const url = location.origin + location.pathname + "#c=" +
    encodeChallenge({ g, l: label, s: score, ...(max != null ? { m: max } : {}) });
  const text = `${emoji} ${title} — ${label}${display ? ` (${display})` : ""}. Beat my read: ${url}`;

  const card = el("div", { class: "share-card" });
  if (activeChallenge) card.appendChild(challengeLine({ score, max }));
  card.appendChild(el("p", { class: "share-card__eyebrow" }, ["📣 Challenge the cohort"]));
  card.appendChild(el("p", { class: "share-card__line" }, [
    `${emoji} ${title} — `, el("strong", {}, [label]), display ? ` · ${display}` : "",
  ]));

  const fallback = el("input", {
    class: "share-card__fallback", type: "text", readonly: "readonly",
    value: text, "aria-label": "Challenge text to copy", style: "display:none",
  });
  const btn = el("button", { class: "btn", onclick: copy }, ["📋 Copy challenge"]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "✅ Copied — paste it in the group chat";
      setTimeout(() => (btn.textContent = "📋 Copy challenge"), 2500);
    } catch {
      fallback.style.display = "block";
      fallback.focus();
      fallback.select();
    }
  }

  card.appendChild(el("div", { class: "share-card__acts" }, [btn, fallback]));
  mount.appendChild(card);
  return card;
}
```

- [ ] **Step 2: Append share/banner CSS to `theme.css`** (after the Task 3 delight block):

```css
/* ---------- challenge banner + share card (share.js) ---------- */
.challenge-banner {
  display: flex; align-items: baseline; gap: 10px;
  background: var(--paper-3); border: 1px solid var(--ink);
  border-left: 4px solid var(--simulation);
  border-radius: var(--radius);
  padding: 10px 14px; margin: 14px 0 0;
}
.challenge-banner__icon { font-size: 18px; }
.challenge-banner__text { margin: 0; font-size: 15px; }
.challenge-banner__x {
  margin-left: auto; background: none; border: 0; cursor: pointer;
  font-size: 18px; line-height: 1; color: var(--muted); padding: 2px 6px;
}
.challenge-banner__x:hover { color: var(--ink); }

.share-card {
  border: 1.5px dashed var(--ink); border-radius: var(--radius);
  background: var(--paper-3);
  padding: 14px 16px; margin-top: 14px;
}
.share-card__eyebrow {
  margin: 0 0 4px; font-family: var(--mono); font-size: 11px; font-weight: 600;
  letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted);
}
.share-card__line { margin: 0 0 10px; font-size: 15.5px; }
.share-card__vs { margin: 0 0 10px; font-family: var(--mono); font-size: 13px; }
.share-card__vs.good { color: var(--good); }
.share-card__vs.bad { color: var(--bad); }
.share-card__acts { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.share-card__fallback {
  width: 100%; font-family: var(--mono); font-size: 12px;
  border: 1px solid var(--rule); border-radius: 2px; padding: 8px; background: var(--paper-2);
}
```

- [ ] **Step 3: Verify in browser (smoke only — full wiring lands with the games)**

In the console of any game page, run:
`import("../../../assets/js/share.js").then(m => m.mountShare(document.querySelector(".panel"), {emoji:"🧪", title:"Test", label:"Smoke", score:1, max:2, display:"1/2"}))`
— card renders, Copy puts the line + URL on the clipboard. Then open that URL manually in a new tab on the same game: banner appears; a mismatched game path shows nothing.

- [ ] **Step 4: Commit**

```bash
git add assets/js/share.js assets/css/theme.css
git commit -m "Add zero-backend share cards and challenge-link banner"
```

---

### Task 6: Quiz engine — compressed feedback, count-up, stamp, share/progress hooks (+ VRIO)

**Files:**
- Modify: `assets/js/quiz.js`
- Modify: `sessions/session-04-resources-capabilities/vrio-quiz/game.js` (one line)

**Interfaces:**
- Consumes: `feedbackBlock, countUp, stamp` (Task 3), `mountShare, initChallenge` (Task 5), `recordResult` (Task 2), `gameIdFromPath` (Task 1).
- Produces: `runQuiz(mount, questions, {onFinish?, share?})` — `share = {emoji, title}`; when present the engine calls `initChallenge()` at start and, on the results screen, `recordResult` + `mountShare` with `label` from the verdict tier, `display: "N/M"`.

- [ ] **Step 1: Update imports and add tiers in `assets/js/quiz.js`**

Replace `import { el, $ } from "./ui.js";` with:

```js
import { el, feedbackBlock, countUp, stamp } from "./ui.js";
import { mountShare, initChallenge } from "./share.js";
import { recordResult } from "./progress.js";
import { gameIdFromPath } from "./results-core.js";

const TIERS = [
  { min: 80, label: "Boardroom-ready", note: "🏆 Boardroom-ready." },
  { min: 50, label: "Solid", note: "📈 Solid — review the misses." },
  { min: 0,  label: "Another pass needed", note: "📚 Worth another pass through the framework." },
];
```

(`$` is currently imported but unused — drop it.)

- [ ] **Step 2: Accept the option and init the challenge**

Change the signature to `export function runQuiz(mount, questions, { onFinish, share } = {})` and add as the first statement of the function body:

```js
  if (share) initChallenge();
```

- [ ] **Step 3: Compress the per-question feedback**

In `choose(idx)`, replace the `const fb = el("div", ...)` block (the `.feedback` construction and `card.appendChild(fb)`) with:

```js
      card.appendChild(feedbackBlock({
        tone: correct ? "good" : "bad",
        verdict: correct ? "✅ Correct." : "❌ Not quite.",
        why: q.explain || "",
      }));
```

- [ ] **Step 4: Rework `renderResult()` — tier label, stamp, count-up, hooks**

Replace the `const verdict = ...` ternary with:

```js
    const tier = TIERS.find((t) => pct >= t.min);
```

and use `tier.note` where `verdict` was used. Capture the result panel in a variable, stamp it, and animate the score. Replace the final `mount.appendChild(el("div", {class:"panel center"}, [...]))` call with:

```js
    const scoreNum = el("span", { class: "num" }, ["0/" + total]);
    const panel = el("div", { class: "panel center" }, [
      el("h2", {}, ["Results"]),
      el("div", { class: "score-badge", style: "margin:8px auto" }, [
        scoreNum,
        el("span", { class: "lbl" }, [`${pct}%`]),
      ]),
      el("p", { class: "muted" }, [tier.note]),
      tagBlock,
      el("button", { class: "btn", onclick: () => { i = 0; score = 0; for (const k in tags) delete tags[k]; render(); } }, ["↺ Try again"]),
    ]);
    mount.appendChild(stamp(panel));
    countUp(scoreNum, score, { format: (v) => `${Math.round(v)}/${total}` });
    if (share) {
      const result = { score, max: total, label: tier.label, display: `${score}/${total}` };
      recordResult(gameIdFromPath(location.pathname), result);
      mountShare(panel, { ...share, ...result });
    }
    onFinish && onFinish({ score, total, pct, tags });
```

- [ ] **Step 5: Pass the share meta from VRIO**

In `sessions/session-04-resources-capabilities/vrio-quiz/game.js`, change the last line to:

```js
runQuiz(document.querySelector("#quiz"), questions, { share: { emoji: "🧠", title: "VRIO Scenarios" } });
```

- [ ] **Step 6: Verify in browser**

Run `node --test tests/` (still green). Play the VRIO quiz end-to-end at `http://localhost:8000/sessions/session-04-resources-capabilities/vrio-quiz/index.html`:
- Each answer: one-line verdict, "Why?" expands, correct option ticks in.
- Results: panel stamps in, score counts up, share card present; Copy → open the copied URL in a new tab → banner shows; finish again → comparison line appears.
- Hub localStorage now has `strategy.progress.v1` with `vrio-quiz`.

- [ ] **Step 7: Commit**

```bash
git add assets/js/quiz.js sessions/session-04-resources-capabilities/vrio-quiz/game.js
git commit -m "Quiz engine: compressed feedback, count-up, stamp, share/progress hooks"
```

---

### Task 7: Hub — progress stamps + meta count

**Files:**
- Modify: `assets/js/hub.js`
- Modify: `assets/css/theme.css` (append one small block after the card styles)

**Interfaces:**
- Consumes: `getProgress` (Task 2), `gameIdFromPath` (Task 1). Hub sits at the repo root, so imports are `./progress.js`, `./results-core.js`.
- Produces: nothing consumed later.

- [ ] **Step 1: Update `assets/js/hub.js`**

Add imports:

```js
import { getProgress } from "./progress.js";
import { gameIdFromPath } from "./results-core.js";
```

In `main()`, before the loop add `const progress = getProgress();` and count played games; pass progress into `gameCard`. Replace the loop + meta lines with:

```js
  let playable = 0, played = 0;
  data.sessions.forEach((session) => {
    const games = session.games || [];
    if (games.length) {
      games.forEach((g) => {
        mount.appendChild(gameCard(g, session, progress));
        if (g.status !== "planned" && g.path) {
          playable++;
          if (progress[gameIdFromPath(g.path)]) played++;
        }
      });
    } else {
      mount.appendChild(comingSoonCard(session));
    }
  });

  const meta = document.querySelector(".hero__meta");
  if (meta) meta.textContent = `${playable} games playable` + (played ? ` · ${played} played` : "");
```

In `gameCard(g, session, progress)`, after `card.appendChild(el("p", {}, [g.description || ""]));` add:

```js
  const rec = playable ? progress[gameIdFromPath(g.path)] : null;
  if (rec) {
    card.appendChild(el("p", { class: "card__stamp" }, [
      `✓ played ×${rec.plays}`,
      rec.best && rec.best.d ? ` · best ${rec.best.d}` : "",
    ]));
  }
```

(Note: `playable` here is `gameCard`'s local `const playable = g.status !== "planned" && g.path;` — guard so planned cards never stamp.)

- [ ] **Step 2: Append stamp CSS to `theme.css`** (after `.card__foot`):

```css
.card__stamp {
  font-family: var(--mono); font-size: 11.5px; letter-spacing: 0.04em;
  color: var(--good); margin: 0 0 10px !important; flex: initial !important;
}
```

(The `!important`s override the generic `.card p { margin: 0 0 16px; flex: 1; }` rule without restructuring it.)

- [ ] **Step 3: Verify in browser**

Open `http://localhost:8000/` after having played VRIO (Task 6): the VRIO card shows `✓ played ×1 · best N/10`; the hero meta reads `9 games playable · 1 played`. Clear the key in DevTools → stamps disappear, meta reverts.

- [ ] **Step 4: Commit**

```bash
git add assets/js/hub.js assets/css/theme.css
git commit -m "Hub: personal-best stamps and played count from localStorage"
```

---

### Task 8: Wire the decision-framework games (Go Global, Strategy Compass, Portfolio Architect)

**Files:**
- Modify: `sessions/session-08-internationalisation/go-global/game.js`
- Modify: `sessions/session-10-uncertain-environments/strategy-compass/game.js`
- Modify: `sessions/session-06-integration-diversification/portfolio-architect/game.js`

**Interfaces:**
- Consumes: `feedbackBlock, stamp, countUp` (ui.js), `mountShare, initChallenge` (share.js), `recordResult` (progress.js), `gameIdFromPath` (results-core.js).
- Pattern for all three: extend imports, call `initChallenge()` right after `mountHowTo(...)`, compress the per-case feedback, and hook the end screen.

- [ ] **Step 1: Go Global**

Imports become:

```js
import { $, el, feedbackBlock, stamp } from "../../../assets/js/ui.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";
```

After the `mountHowTo({...});` call add `initChallenge();`.

In `lockIn()`, replace the feedback append:

```js
  $("#feedback").appendChild(feedbackBlock({
    tone: cls,
    verdict: `<strong>${pts}/5 points</strong> — ${marks.join(" · ")}.`,
    why: `<strong>The expert read:</strong> ${c.explain}`,
  }));
```

In `finish()`, define a plain-text label next to the verdict ternary:

```js
  const label = pct >= 80 ? "Globally fluent" : pct >= 50 ? "Getting there" : "Map needs another look";
```

then after the existing `$("#feedback").appendChild(...)` line, stamp that same element and hook up share/progress:

```js
  stamp($("#feedback").lastChild);
  const result = { score, max: MAXPTS, label, display: `${score}/${MAXPTS}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "🌍", title: "Go Global", ...result });
```

- [ ] **Step 2: Strategy Compass** — identical pattern:

Same import extension + `initChallenge();` after `mountHowTo`.

`lockIn()` feedback append becomes:

```js
  $("#feedback").appendChild(feedbackBlock({
    tone: cls,
    verdict: `<strong>${pts}/4 points</strong> — ${marks.join(" · ")}.`,
    why: `<strong>The expert diagnosis:</strong> ${c.explain}`,
  }));
```

`finish()` label + hooks (after the feedback append):

```js
  const label = pct >= 80 ? "Environment reader" : pct >= 50 ? "Getting there" : "One playbook, six worlds";
  stamp($("#feedback").lastChild);
  const result = { score, max: MAXPTS, label, display: `${score}/${MAXPTS}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "🧭", title: "Strategy Compass", ...result });
```

- [ ] **Step 3: Portfolio Architect** — same pattern:

Same import extension + `initChallenge();` after `mountHowTo`.

In `decide()`, replace the feedback append with (the consistency warning stays in the verdict — it's a key teaching signal):

```js
  $("#feedback").appendChild(feedbackBlock({
    tone: cls,
    verdict: `<strong>${pts}/4 points</strong> — ${marks.join(" · ")}.` +
      (!consistent ? `<br>⚠️ Your decision didn't follow from your own test answers — the tests exist precisely to make the decision for you.` : ""),
    why: `<strong>The expert read:</strong> ${d.explain}`,
  }));
```

In `finish()` (keep the full verdict + BCG note visible — it's the reward moment), after the feedback append:

```js
  const label = pct >= 80 && junk === 0 ? "Disciplined portfolio architect"
    : junk >= 2 || pct < 45 ? "Conglomerate discount incoming" : "Mixed record";
  stamp($("#feedback").lastChild);
  const result = { score, max: MAXPTS, label, display: `${score}/${MAXPTS}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "🏗️", title: "Portfolio Architect", ...result });
```

- [ ] **Step 4: Verify in browser**

Play each of the three end-to-end: per-case feedback is one line + "Why?"; final verdict stamps in; share card works; hub shows all three stamped. Test one challenge round-trip (copy from Go Global, open in new tab, beat/lose comparison renders).

- [ ] **Step 5: Commit**

```bash
git add sessions/session-08-internationalisation/go-global/game.js \
        sessions/session-10-uncertain-environments/strategy-compass/game.js \
        sessions/session-06-integration-diversification/portfolio-architect/game.js
git commit -m "Wire decision games: compressed feedback + share/progress hooks"
```

---

### Task 9: Wire Five Forces + Price War

**Files:**
- Modify: `sessions/session-02-competitive-analysis/five-forces/game.js`
- Modify: `sessions/session-03-competitive-dynamics/price-war/game.js`

**Interfaces:** consumes the same shared helpers as Task 8.

- [ ] **Step 1: Five Forces** — imports become:

```js
import { $, el, slider, bar, scoreColor, feedbackBlock, stamp, countUp } from "../../../assets/js/ui.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";
```

`initChallenge();` after `mountHowTo`.

In `submitCase()`, replace the `$("#challengeFeedback").innerHTML = ...` panel string with:

```js
  $("#challengeFeedback").innerHTML = "";
  $("#challengeFeedback").appendChild(feedbackBlock({
    tone: pts >= 7 ? "good" : pts >= 4 ? "flat" : "bad",
    verdict: `<strong>${pts}/10 for this case.</strong>`,
    why: rows.join("") + `<p class="muted" style="margin:10px 0 0"><strong>💡 The point:</strong> ${c.takeaway}</p>`,
  }));
```

In `finishChallenge()`, keep the existing verdict panel; then stamp, count up the score, and hook. The panel is written via `innerHTML` — switch it to elements so we can reference the score node:

```js
  const label = pct >= 75 ? "Structural analyst" : pct >= 45 ? "Decent instincts" : "Sliders before verdicts";
  const scoreEl = el("strong", {}, [`0/${max}`]);
  const panel = el("div", { class: "panel center", style: "margin:14px 0 0;padding:18px" }, [
    el("h3", { style: "margin:0 0 8px" }, ["🎯 Challenge complete"]),
    el("p", { class: "muted", style: "margin:0 0 8px" }, ["Final score ", scoreEl, ` (${pct}%).`]),
    el("p", { class: "muted", style: "margin:0", html: v }),
  ]);
  $("#challengeFeedback").innerHTML = "";
  $("#challengeFeedback").appendChild(stamp(panel));
  countUp(scoreEl, caseScore, { format: (n) => `${Math.round(n)}/${max}` });
  const result = { score: caseScore, max, label, display: `${caseScore}/${max}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#challengeFeedback"), { emoji: "🎯", title: "Five Forces — Analyst challenge", ...result });
```

(`v` is the existing verdict ternary, unchanged.)

- [ ] **Step 2: Price War** — the scored moment is the mystery-rival guess.

Imports: add `feedbackBlock, stamp` to the ui.js import; add the three shared-module imports as in Task 8. `initChallenge();` after `mountHowTo`.

In `guess(key)`, replace the `area.appendChild(el("div", { class: "feedback ..." }, [...]))` block with:

```js
  const label = right ? `Identified ${truth.name} in ${history.length} rounds` : "Misread the rival";
  area.appendChild(stamp(feedbackBlock({
    tone: right ? "good" : "bad",
    verdict: right ? `✅ <strong>Identified — ${truth.emoji} ${truth.name}.</strong>` : `❌ <strong>It was ${truth.emoji} ${truth.name}.</strong>`,
    why:
      (right ? "You read the reaction function from behaviour alone — " : "Compare the rounds where you undercut with what came next — ") +
      "this is the session's real skill: predicting a competitor's response (the AMC logic — is the rival aware, motivated and capable of hitting back?) before you commit to a move. " +
      "Keep playing: the rival is now revealed, so test how you'd price against it knowingly.",
  })));
  const result = { score: right ? 1 : 0, max: 1, label, display: right ? "identified" : "misread" };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare(area, { emoji: "⚔️", title: "Price War — Mystery rival", ...result });
```

- [ ] **Step 3: Verify in browser**

Five Forces: run the analyst challenge end-to-end (4 cases) — per-case one-liner + "Why?", final stamp + count-up + share. Price War: play a mystery rival for 4+ rounds, guess, see the stamped verdict + share card. Challenge round-trip on Price War (a 1/1 vs 0/1 comparison). Hub stamps both.

- [ ] **Step 4: Commit**

```bash
git add sessions/session-02-competitive-analysis/five-forces/game.js \
        sessions/session-03-competitive-dynamics/price-war/game.js
git commit -m "Wire Five Forces and Price War: compressed feedback + hooks"
```

---

### Task 10: Wire the simulations (Stuck in the Middle, Winner's Curse, Platform Wars)

**Files:**
- Modify: `sessions/session-05-cost-and-differentiation/stuck-in-the-middle/game.js`
- Modify: `sessions/session-07-ma-and-alliances/winners-curse/game.js`
- Modify: `sessions/session-09-digital-strategy/platform-wars/game.js`

**Interfaces:** consumes the same shared helpers as Task 8. Money/wedge results carry **no `max`** — comparison is on raw score (spec §2).

- [ ] **Step 1: Stuck in the Middle**

Imports: add `feedbackBlock, stamp` to the ui.js import line; add share/progress/results-core imports; `initChallenge();` after `mountHowTo`.

In `choose(move)`, replace the quarterly `$("#feedback").appendChild(el("div", { class: "feedback " + tone, html: ... }))` block with:

```js
  $("#feedback").appendChild(feedbackBlock({
    tone,
    verdict:
      `<strong>${move.t}.</strong> 📊 Your share <strong>${Math.round(sh.get(state.you) * 100)}%</strong>, ` +
      `profit <strong>$${q.you.toFixed(1)}m</strong> (LATAM $${q.latam.toFixed(1)}m` +
      (state.jet.active ? `, JetSMART $${q.jet.toFixed(1)}m` : "") + `).`,
    why: move.why + (notes.length ? "<br>" + notes.join("<br>") : "") + "<br>" + rivalNote,
  }));
```

In `finish()` (full verdict body stays visible — reward moment), after the feedback append:

```js
  const label = stuck ? "Stuck in the middle" : costLeader ? "Committed cost leader"
    : differentiator ? "Clear differentiator" : "Coherent but unfinished";
  stamp($("#feedback").lastChild);
  const result = { score: Math.round(g), label, display: `wedge ${Math.round(g)}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "⚖️", title: "Stuck in the Middle?", ...result });
```

- [ ] **Step 2: Winner's Curse**

Imports + `initChallenge();` as above (per-round `#reveal` text is already tight — leave `resolve()` alone).

In `finish()`, after `$("#reveal").innerHTML = verdict;` add `stamp($("#reveal"));` and before the Play-again button append:

```js
  const label = total >= 25 && cursedCount <= 1 ? "Disciplined acquirer"
    : total < 0 || cursedCount >= 3 ? "Serial overpayer" : "Mixed record";
  const result = { score: Math.round(total), label, display: `£${Math.round(total)}m` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#acts"), { emoji: "💸", title: "Winner's Curse", ...result });
```

- [ ] **Step 3: Platform Wars**

Imports + `initChallenge();` as above.

In `runQuarter()`, replace the quarterly feedback append with:

```js
  $("#feedback").appendChild(feedbackBlock({
    tone,
    verdict:
      `<strong>Q${s.q + 1}:</strong> diners <strong>${s.D.toFixed(0)}k</strong> ` +
      `(+${growD.toFixed(1)}k / −${lostD.toFixed(1)}k) · restaurants <strong>${Math.round(s.R)}</strong> · ` +
      `<strong>${pq >= 0 ? "+" : ""}£${pq.toFixed(1)}m</strong> this quarter.`,
    why:
      `GMV £${gmv.toFixed(1)}m × ${take}% take = revenue £${revenue.toFixed(1)}m − costs £${costs.toFixed(1)}m.` +
      (notes.length ? "<br>" + notes.join("<br>") : ""),
  }));
```

In `finish(share)` — **rename the parameter to `finalShare`** (both in the signature and the `return finish(share)` call site) so it can't shadow the share module. Full verdict stays visible; after the feedback append:

```js
  const label = finalShare >= 0.60 && state.profit >= 0 ? "Platform king"
    : finalShare >= 0.60 ? "Winner-take-most" : finalShare < 0.40 ? "Squeezed out"
    : state.profit > 3 ? "Profitable consolidator" : "Created value, captured none";
  stamp($("#feedback").lastChild);
  const result = { score: Math.round(state.profit * 10) / 10, label, display: `£${state.profit.toFixed(1)}m · ${Math.round(finalShare * 100)}% share` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "📱", title: "Platform Wars", ...result });
```

- [ ] **Step 4: Verify in browser**

Play all three end-to-end. Quarterly feedback is one line of numbers + "Why?" (event notes live inside). Verdicts stamp; share cards carry the money/wedge displays; a challenge round-trip on Stuck in the Middle compares raw wedges. Hub now stamps all nine games.

- [ ] **Step 5: Commit**

```bash
git add sessions/session-05-cost-and-differentiation/stuck-in-the-middle/game.js \
        sessions/session-07-ma-and-alliances/winners-curse/game.js \
        sessions/session-09-digital-strategy/platform-wars/game.js
git commit -m "Wire simulations: compressed feedback + share/progress hooks"
```

---

### Task 11: Template + docs sync

**Files:**
- Modify: `templates/game-template/game.js`
- Modify: `docs/DESIGN.md`, `docs/ADDING-A-GAME.md`, `docs/design-notes.md`, `README.md`

- [ ] **Step 1: Template** — read `templates/game-template/game.js` first; extend it with the standard wiring so new games are born with the features: the three extra imports, `initChallenge()` after `mountHowTo`, and a commented example end-of-game hook:

```js
// At your end screen: record the run + offer a challenge link.
// const result = { score, max: MAX, label: "Verdict label", display: `${score}/${MAX}` };
// recordResult(gameIdFromPath(location.pathname), result);
// mountShare($("#feedback"), { emoji: "🎲", title: "Your Game", ...result });
```

- [ ] **Step 2: docs/DESIGN.md** — update: the "learning sandwich" principle bullet (how-to card → mission strip, content collapsed not deleted); the shared-engines list (add `results-core.js`, `progress.js`, `share.js`, and the new `ui.js` helpers `feedbackBlock/countUp/stamp`); add a short **Results, sharing & progression** section (payload shape, localStorage key, untrusted-string rule, ties-to-challenger rule); add a **Testing** section: `node --test tests/` (Node ≥22.7), pure logic only, everything else is verified in the browser.

- [ ] **Step 3: docs/ADDING-A-GAME.md** — read it first, then add the wiring steps a new game needs (initChallenge + end-screen hook, matching the template).

- [ ] **Step 4: docs/design-notes.md** — move "faint page-load reveal on the matrix cells" from *Ideas not yet taken* to *Choices to keep*; note the mission-strip decision (goal visible, learning text demoted to `<details>` — the sandwich survives, the wall of text doesn't) and the share/progress additions (zero-backend on purpose).

- [ ] **Step 5: README.md** — update the learning-sandwich paragraph to describe the mission strip; add a short **Challenge a classmate** subsection (copy a result, the link carries the score in the URL hash — no accounts, no server) and a line on hub progress stamps (stored locally); mention `node --test tests/` under Tech notes.

- [ ] **Step 6: Commit**

```bash
git add templates/ docs/DESIGN.md docs/ADDING-A-GAME.md docs/design-notes.md README.md
git commit -m "Sync template and docs with mission strip, sharing and progression"
```

---

### Task 12: Full verification pass + screenshots

**Files:**
- Create: `docs/screenshots/appeal-pass/` (hub + representative game shots)

- [ ] **Step 1: Unit tests** — `node --test tests/` → all pass.

- [ ] **Step 2: Full sweep** — with `python3 -m http.server 8000` running, play **all nine games end-to-end** in the browser. Per game check: mission strip collapsed with first decision above the fold (~1280×800); feedback = verdict line + working "Why?"; end screen stamps in; share card present; hub stamp appears after playing.

- [ ] **Step 3: Challenge round-trips** — for one ratio-scored game (VRIO) and one raw-scored game (Stuck in the Middle): finish → Copy challenge → open the URL in a fresh tab → banner shows the label/score → finish again → beat/stand line is correct (ties go to the challenger). Also open a challenge URL for game A on game B's page → no banner; open a hand-mangled `#c=zzz` → no banner, no console error.

- [ ] **Step 4: Degradations** — DevTools → Rendering → `prefers-reduced-motion: reduce`: no stamp/count-up/reveal/tick animation, everything still functional. DevTools → Application → clear `strategy.progress.v1`: hub reverts cleanly. Block clipboard permission → Copy falls back to the selectable input.

- [ ] **Step 5: Mobile** — responsive mode at 390px: mission strip, banner, share card, hub stamps all legible; no horizontal scroll on hub or a game page.

- [ ] **Step 6: Screenshots** — capture to `docs/screenshots/appeal-pass/`: hub with progress stamps; one game showing the mission strip + first decision above the fold; one stamped verdict with share card; one challenge banner. (Before-state screenshots already exist in `docs/screenshots/`.)

- [ ] **Step 7: Commit**

```bash
git add docs/screenshots/appeal-pass/
git commit -m "Add appeal-pass verification screenshots"
```

---

## Plan Self-Review (done at write time)

- **Spec coverage:** mission strip → T4; feedback compression → T3 (helper) + T6/8/9/10 (adoption); stamp/count-up/tick/hero reveal → T3 (+T6 quiz tick usage); share/challenge → T5 (+ per-game hooks); comparison rule incl. ties → T1 `beats`; progression → T2 + T7; per-game result table → T6/8/9/10 labels match the spec table; error handling (malformed hash, clipboard fallback, storage no-op) → T1/T2/T5 + verified in T12; template/docs → T11; verification steps → per-task + T12. No gaps found.
- **Placeholder scan:** clean — every code step carries the actual code; doc edits (T11) specify the exact content changes required.
- **Type consistency:** result objects are `{score, max?, label, display?}` at call sites, stored/encoded as `{s, m?, l, d?}` — the mapping happens in exactly two places (`recordResult`, `mountShare`→`encodeChallenge`), both shown. `initChallenge`/`mountShare`/`feedbackBlock`/`stamp`/`countUp`/`recordResult`/`getProgress`/`gameIdFromPath` names are identical across all tasks.
