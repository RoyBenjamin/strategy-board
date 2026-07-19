# Promo Links & Going Public Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the playground promote Roy — sitewide byline, social preview cards, a Share-on-LinkedIn action, a README author block — and take the repo public as `strategy-board` with protections and a `play-strategy.roybenjamin.com` subdomain.

**Architecture:** Links live in one new module (`assets/js/byline.js`); game pages mount a footer from it, the hub footer imports it. OpenGraph meta is static HTML per page (scrapers don't run JS). The LinkedIn share is a plain anchor in the existing share card. Repo/domain work is `gh` + Vercel-dashboard operations sequenced so failure at any step leaves a working site.

**Tech Stack:** Vanilla HTML/CSS/ES modules; `gh` CLI; Vercel dashboard (domain step, user-assisted).

**Spec:** `docs/superpowers/specs/2026-07-19-promo-links-design.md` (approved).

## Global Constraints

- Branch `feature/promo-and-public`. Commit per task. Do not push until Task 5 says so (push happens after the rename).
- Zero build, zero backend, no npm, no `package.json`.
- `PROD_URL` = `https://play-strategy.roybenjamin.com` — all `og:url`/`og:image` values are absolute on this domain, using **clean paths** (no `index.html`, no trailing slash, matching `vercel.json`'s `trailingSlash: false`; hub URL is `https://play-strategy.roybenjamin.com` with no trailing path).
- Links: LinkedIn `https://www.linkedin.com/in/roy-b/` · GitHub `https://github.com/RoyBenjamin/strategy-board`. **No Substack, no Patreon, no analytics.**
- Byline copy: `Made by Roy Benjamin` + `LinkedIn ↗` + `GitHub ↗`; og description suffix: `Built by Roy Benjamin.`
- All external links: `target="_blank" rel="noopener"`.
- Existing CSS tokens only; mono voice for the byline.
- Unit tests: `node --test` from repo root (11 tests) must stay green after every task.

---

### Task 1: Byline module + CSS + hub footer + template

**Files:**
- Create: `assets/js/byline.js`
- Modify: `assets/css/theme.css` (append after the `.share-card__fallback` rule)
- Modify: `assets/js/hub.js` (import + footer append at end of `main()`)
- Modify: `templates/game-template/game.js` (import + call)

**Interfaces:**
- Produces: `AUTHOR = {name, links: [{label, href}]}` and `mountByline(): HTMLElement` — appends `<footer class="byline">` to `body > .wrap` (fallback `document.body`). Task 2 calls `mountByline()` from every game.

- [ ] **Step 1: Create `assets/js/byline.js`**

```js
/* ============================================================
   byline.js — the author byline every page carries.
   ONE place to change the links (the hub footer imports AUTHOR;
   game pages call mountByline()). Add Substack here when it has
   posts.
   ============================================================ */

import { el } from "./ui.js";

export const AUTHOR = {
  name: "Roy Benjamin",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/roy-b/" },
    { label: "GitHub", href: "https://github.com/RoyBenjamin/strategy-board" },
  ],
};

/** Append the quiet author footer to the page. */
export function mountByline() {
  const foot = el("footer", { class: "byline" }, [
    el("span", {}, [`Made by ${AUTHOR.name}`]),
    ...AUTHOR.links.map((l) =>
      el("a", { href: l.href, target: "_blank", rel: "noopener" }, [`${l.label} ↗`])
    ),
  ]);
  (document.querySelector("body > .wrap") || document.body).appendChild(foot);
  return foot;
}
```

- [ ] **Step 2: Append `.byline` CSS to `assets/css/theme.css`** (directly after the `.share-card__fallback` rule, before the FOOTER section):

```css
/* ---------- author byline (byline.js) ---------- */
.byline {
  border-top: 1px solid var(--rule);
  margin-top: 40px;
  padding: 14px 0 4px;
  display: flex; gap: 18px; flex-wrap: wrap;
  font-family: var(--mono); font-size: 12px; letter-spacing: 0.04em; color: var(--muted);
}
.byline a { color: var(--ink); }
```

- [ ] **Step 3: Hub footer.** In `assets/js/hub.js`, add to the imports:

```js
import { AUTHOR } from "./byline.js";
```

and at the end of `main()` (after the hero-meta update):

```js
  const foot = document.querySelector(".site-footer");
  if (foot) {
    const authorBits = [`Made by ${AUTHOR.name}`];
    const span = el("span", { class: "site-footer__author" }, authorBits);
    AUTHOR.links.forEach((l) => {
      span.appendChild(document.createTextNode(" · "));
      span.appendChild(el("a", { href: l.href, target: "_blank", rel: "noopener" }, [`${l.label} ↗`]));
    });
    foot.appendChild(span);
  }
```

- [ ] **Step 4: Template.** In `templates/game-template/game.js`, add the import (matching its existing `../../../assets/js/` depth) and a `mountByline();` call right after the existing `initChallenge();` call:

```js
import { mountByline } from "../../../assets/js/byline.js";
```
```js
mountByline();
```

- [ ] **Step 5: Verify** — `node --check assets/js/byline.js assets/js/hub.js templates/game-template/game.js` clean; `node --test` 11/11. In the browser (server running): hub footer shows `Made by Roy Benjamin · LinkedIn ↗ · GitHub ↗`.

- [ ] **Step 6: Commit**

```bash
git add assets/js/byline.js assets/css/theme.css assets/js/hub.js templates/game-template/game.js
git commit -m "Add author byline module; hub footer and template carry it"
```

---

### Task 2: Mount the byline in all nine games

**Files:** Modify each of:
- `sessions/session-02-competitive-analysis/five-forces/game.js`
- `sessions/session-03-competitive-dynamics/price-war/game.js`
- `sessions/session-04-resources-capabilities/vrio-quiz/game.js`
- `sessions/session-05-cost-and-differentiation/stuck-in-the-middle/game.js`
- `sessions/session-06-integration-diversification/portfolio-architect/game.js`
- `sessions/session-07-ma-and-alliances/winners-curse/game.js`
- `sessions/session-08-internationalisation/go-global/game.js`
- `sessions/session-09-digital-strategy/platform-wars/game.js`
- `sessions/session-10-uncertain-environments/strategy-compass/game.js`

**Interfaces:** Consumes `mountByline` from Task 1.

- [ ] **Step 1:** In each file, add with the other shared imports:

```js
import { mountByline } from "../../../assets/js/byline.js";
```

and immediately after that game's existing `initChallenge();` call add:

```js
mountByline();
```

(Identical two lines in all nine files. VRIO has no `initChallenge()` call of its own — the quiz engine handles challenges — so in `vrio-quiz/game.js` place `mountByline();` directly after the `mountHowTo({...});` call.)

- [ ] **Step 2: Verify** — `node --check` all nine files; `node --test` 11/11; in the browser open one game of each type (e.g. VRIO, Winner's Curse, Go Global): footer byline renders inside the page wrap, links open the right profiles in new tabs.

- [ ] **Step 3: Commit**

```bash
git add sessions/
git commit -m "Mount the author byline on every game page"
```

---

### Task 3: OpenGraph / Twitter meta on all ten pages

**Files:** Modify the `<head>` of:
- `index.html`
- the nine game `index.html` files listed in Task 2 (same folders)
- `templates/game-template/index.html` (commented example block)

**Interfaces:** none (inert markup).

- [ ] **Step 1: Hub.** In `index.html`, directly after the `<link rel="stylesheet" ...>` line insert:

```html
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Strategy Board" />
  <meta property="og:title" content="Strategy Board — learn strategy by playing it" />
  <meta property="og:description" content="Small, playable games for learning strategy frameworks — one per GMBA Strategy session. Built by Roy Benjamin." />
  <meta property="og:url" content="https://play-strategy.roybenjamin.com" />
  <meta property="og:image" content="https://play-strategy.roybenjamin.com/docs/screenshots/appeal-pass/hub-progress-stamps.jpg" />
  <meta property="og:image:width" content="1568" />
  <meta property="og:image:height" content="764" />
  <meta name="twitter:card" content="summary_large_image" />
```

- [ ] **Step 2: Games.** In each game's `index.html`, directly after its `<link rel="stylesheet" ...>` line insert the same nine lines, with `og:title`, `og:description`, and `og:url` replaced per game (og:site_name, og:type, og:image trio, twitter:card identical everywhere). Exact values (no emoji in titles):

| Game | og:title | og:description | og:url |
|---|---|---|---|
| five-forces | `Five Forces Analyzer — Strategy Board` | `Tune the five competitive forces and watch industry attractiveness shift in real time. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-02-competitive-analysis/five-forces` |
| price-war | `Price War — Strategy Board` | `Set your price each round against a reactive rival. Cooperate, defect, or play tit-for-tat. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-03-competitive-dynamics/price-war` |
| vrio-quiz | `VRIO Scenarios — Strategy Board` | `Decide whether each resource is Valuable, Rare, Inimitable and Organised — and what edge it yields. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-04-resources-capabilities/vrio-quiz` |
| stuck-in-the-middle | `Stuck in the Middle? — Strategy Board` | `Run Sky Airline for 8 quarters between LATAM and JetSMART — commit to one engine or get squeezed. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-05-cost-and-differentiation/stuck-in-the-middle` |
| portfolio-architect | `Portfolio Architect — Strategy Board` | `Eight deals cross your desk — run the better-off and ownership tests, then acquire, partner or walk. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-06-integration-diversification/portfolio-architect` |
| winners-curse | `Winner's Curse — Strategy Board` | `Bid for takeover targets against rivals — overpay and you're cursed; sometimes you should ally instead. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-07-ma-and-alliances/winners-curse` |
| go-global | `Go Global — Strategy Board` | `Six border crossings — match strategy posture, entry mode and timing to each market's evidence. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-08-internationalisation/go-global` |
| platform-wars | `Platform Wars — Strategy Board` | `Balance both sides of a delivery platform's network, out-grow a funded rival, and monetise at the right moment. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-09-digital-strategy/platform-wars` |
| strategy-compass | `Strategy Compass — Strategy Board` | `Diagnose six environments — residual uncertainty and the strategy style each one rewards. Built by Roy Benjamin.` | `https://play-strategy.roybenjamin.com/sessions/session-10-uncertain-environments/strategy-compass` |

- [ ] **Step 3: Template.** In `templates/game-template/index.html`, after its stylesheet link insert the same block wrapped in an HTML comment, with `og:title` `YOUR GAME — Strategy Board`, `og:description` `One line about your game. Built by Roy Benjamin.`, and `og:url` `https://play-strategy.roybenjamin.com/sessions/session-NN-topic/your-game`, preceded by the line `<!-- Uncomment + fill in when you register the game: -->`.

- [ ] **Step 4: Verify** — `grep -L "og:title" index.html sessions/*/*/index.html` prints nothing (every page has it); `grep -c "og:" index.html` = 7; pages still render in the browser.

- [ ] **Step 5: Commit**

```bash
git add index.html sessions/ templates/game-template/index.html
git commit -m "Add OpenGraph and Twitter preview meta to every page"
```

---

### Task 4: Share on LinkedIn + README author block

**Files:**
- Modify: `assets/js/share.js` (the `share-card__acts` row in `mountShare`)
- Modify: `assets/css/theme.css` (the `.share-card__acts` rule)
- Modify: `README.md`

**Interfaces:** Consumes the existing `url` local in `mountShare` (the challenge URL).

- [ ] **Step 1:** In `assets/js/share.js` `mountShare`, replace

```js
  card.appendChild(el("div", { class: "share-card__acts" }, [btn, fallback]));
```

with

```js
  const linkedin = el("a", {
    class: "btn ghost",
    href: "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url),
    target: "_blank", rel: "noopener",
  }, ["in Share on LinkedIn"]);
  card.appendChild(el("div", { class: "share-card__acts" }, [btn, linkedin, fallback]));
```

- [ ] **Step 2:** In `assets/css/theme.css`, replace the `.share-card__acts` rule with a row layout (fallback input takes the full row):

```css
.share-card__acts { display: flex; flex-flow: row wrap; gap: 8px; align-items: center; }
.share-card__fallback { flex-basis: 100%; }
```

(Keep the existing `.share-card__fallback` property block; only add the `flex-basis` line to it — or include it in this rule as shown.)

- [ ] **Step 3: README.** In `README.md`, insert before the `## 📜 License` section:

```markdown
## 👤 About the author

Built by **Roy Benjamin** — GMBA student at Imperial College Business School, learning strategy by
building it. Say hi on [LinkedIn](https://www.linkedin.com/in/roy-b/) — and yes, this repo is the
portfolio piece: developed in the open, zero-build, reviewed and tested.
```

Also in the `## 🌐 Hosting` section, add as its first line:

```markdown
**Live at [play-strategy.roybenjamin.com](https://play-strategy.roybenjamin.com).**
```

- [ ] **Step 4: Verify** — `node --check assets/js/share.js`; `node --test` 11/11; in the browser finish any game: the result card shows Copy + "in Share on LinkedIn" side by side; the LinkedIn link opens the share dialog with the challenge URL.

- [ ] **Step 5: Commit**

```bash
git add assets/js/share.js assets/css/theme.css README.md
git commit -m "Add Share-on-LinkedIn action and README author block"
```

---

### Task 5: Rename repo, go public, protections, push branch

**Files:** none (GitHub operations) — run from the repo root.

- [ ] **Step 1: Rename** (GitHub redirects the old name):

```bash
git remote get-url origin        # note the scheme (git@ vs https) — keep it below
gh repo rename strategy-board --repo RoyBenjamin/strategy --yes
git remote set-url origin git@github.com:RoyBenjamin/strategy-board.git   # use https form if that's what origin had
git fetch origin && git remote show origin | head -3
```

Expected: fetch works against the new name.

- [ ] **Step 2: Flip public** (history already audited clean — no env files, no secrets, license present):

```bash
gh repo edit RoyBenjamin/strategy-board --visibility public --accept-visibility-change-consequences
gh repo view RoyBenjamin/strategy-board --json name,visibility
```

Expected: `"visibility": "PUBLIC"`.

- [ ] **Step 3: Branch protection on main** (block force-pushes and deletion; no required reviews — sole maintainer):

```bash
gh api -X PUT repos/RoyBenjamin/strategy-board/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": null,
  "enforce_admins": false,
  "required_pull_request_reviews": null,
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
gh api repos/RoyBenjamin/strategy-board/branches/main/protection --jq '{force: .allow_force_pushes.enabled, del: .allow_deletions.enabled}'
```

Expected: `{"force":false,"del":false}`.

- [ ] **Step 4: Secret-scanning push protection** (scanning itself is automatic on public repos):

```bash
gh api -X PATCH repos/RoyBenjamin/strategy-board --input - <<'JSON'
{ "security_and_analysis": { "secret_scanning_push_protection": { "status": "enabled" } } }
JSON
```

- [ ] **Step 5: Push the branch** (now that the remote is renamed):

```bash
git push -u origin feature/promo-and-public
```

- [ ] **Step 6: Verify Vercel survived the rename** — its GitHub integration tracks the repo ID: confirm the branch push triggered a preview deployment (Vercel dashboard, or `curl -sI https://strategy-beta-ten.vercel.app` still 200 for production). If the integration lost the repo (unlikely), relink in Vercel project settings → Git.

No commit (nothing in the working tree changed).

---

### Task 6: Domain (user-assisted), final verification, PR

**Files:** none.

- [ ] **Step 1: Domain — Roy does this part** (5 minutes):
  1. Vercel dashboard → project **strategy** → Settings → Domains → Add → `play-strategy.roybenjamin.com`.
  2. Vercel shows the required record — a CNAME from `play-strategy` to `cname.vercel-dns.com` (use exactly what the dashboard says).
  3. Add that CNAME at roybenjamin.com's DNS provider.

- [ ] **Step 2: Verify domain** (may need DNS propagation time):

```bash
curl -sI https://play-strategy.roybenjamin.com | head -5
```

Expected: `HTTP/2 200` (until propagation completes, this may fail — the PR does not need to wait for it).

- [ ] **Step 3: Full browser check** — hub footer byline; byline on one game of each type; challenge round-trip still works; "Share on LinkedIn" opens the dialog; `curl -s https://play-strategy.roybenjamin.com/sessions/session-07-ma-and-alliances/winners-curse | grep og:` shows the meta (post-deploy) — or check the preview-deploy URL pre-merge.

- [ ] **Step 4: Open the PR:**

```bash
gh pr create --base main --title "Author byline, social preview cards, Share on LinkedIn — and the repo goes public" --body "..."
```

(Body: summarize the four spec sections + repo ops; end with the standard Claude Code attribution line.)

- [ ] **Step 5:** After merge + deploy: paste `https://play-strategy.roybenjamin.com` and one game URL into LinkedIn's post composer and confirm the preview card (title, description with byline, board image).

---

## Plan Self-Review (done at write time)

- **Spec coverage:** §1 byline → Tasks 1–2; §2 og cards → Task 3; §3 LinkedIn share + README → Task 4; §4 rename/public/protections → Task 5; §5 domain → Task 6. No gaps.
- **Placeholder scan:** the Task 6 PR body says "..." — intentional: it's prose the executor writes from the spec summary, not code; everything executable is exact. Template og block is explicitly a commented example by design.
- **Type consistency:** `AUTHOR`/`mountByline` names match across Tasks 1–2; `url` local exists in `mountShare` (verified in share.js); `.share-card__acts`/`.share-card__fallback` class names match theme.css.
