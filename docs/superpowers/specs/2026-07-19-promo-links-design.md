# Promo links & going public

**Date:** 2026-07-19 · **Branch:** `feature/promo-and-public` · **Status:** approved design

## Context

The playground now works well as a product (see the appeal pass, merged as PR #5). Roy wants it to
promote him: the site should route interested classmates to his profiles, and the repo should serve
as public portfolio proof. Decisions taken with Roy:

- **In:** sitewide byline (LinkedIn + GitHub), balanced OpenGraph preview cards, a "Share on
  LinkedIn" action on result cards, a README author block, repo renamed and made public with
  protections.
- **Out:** Patreon (too early; would cost cohort goodwill), Substack link (empty for now — add
  later, one-line change), analytics/trackers/email capture (would cheapen it), a face/photo in
  preview cards.
- **Links:** LinkedIn `https://www.linkedin.com/in/roy-b/` · GitHub `https://github.com/RoyBenjamin/strategy-board` (post-rename).

## Resolved inputs

- `PROD_URL` = `https://play-strategy.roybenjamin.com` — Roy owns roybenjamin.com (hosted off-Vercel),
  so the site gets a **subdomain**: added to the Vercel `strategy` project + one CNAME at Roy's DNS
  provider. A path under the root domain (`roybenjamin.com/play-strategy`) was considered and
  rejected: it would require the root domain's host to reverse-proxy, or migrating the personal
  site to Vercel — revisit only if that migration ever happens.
- Current deployment URL (`https://strategy-beta-ten.vercel.app`) keeps working; the custom domain
  becomes canonical in `og:url`.

## Design

### 1. Byline (sitewide)

New module `assets/js/byline.js` — the **single source of truth** for the links:

- Exports `AUTHOR_LINKS` (name + `[{label, href}]`: LinkedIn, GitHub) and `mountByline()`, which
  appends `<footer class="byline">` to the end of the game shell: quiet mono voice, hairline top
  rule, `Made by Roy Benjamin · LinkedIn ↗ · GitHub ↗`, links `target="_blank" rel="noopener"`.
- Each of the nine `game.js` files adds one `mountByline()` call after its existing wiring; the
  template gets the call so future games inherit it.
- The hub keeps its static footer but `hub.js` appends the same links into it from `AUTHOR_LINKS`,
  so a URL change is always a one-file edit.
- CSS: one small `.byline` block in `theme.css`, existing tokens only.

### 2. Social preview cards (balanced)

Static `og:`/`twitter:` meta in all ten HTML heads (scrapers don't run JS; challenge links point at
game pages, so every game page needs its own):

- Per page: `og:title` (game title / site title), `og:description` (the page's existing one-liner +
  `Built by Roy Benjamin.`), `og:url` (absolute, `PROD_URL` + the **clean path** — no `index.html`,
  no trailing slash, matching the deployed URLs under `vercel.json`'s `trailingSlash: false`),
  `og:type` `website`.
- Shared: `og:site_name` "Strategy Board", `og:image` = absolute URL of
  `docs/screenshots/appeal-pass/hub-progress-stamps.jpg` (the board; no face, no pitch),
  `twitter:card` = `summary_large_image`.
- Nothing visible on the site changes.

### 3. Share on LinkedIn + README author block

- `share.js` `mountShare`: next to "📋 Copy challenge", add an anchor styled as a `.btn ghost` —
  `in Share on LinkedIn` — pointing at
  `https://www.linkedin.com/sharing/share-offsite/?url=<encodeURIComponent(challengeUrl)>`,
  `target="_blank" rel="noopener"`. LinkedIn renders the unfurl from §2's meta; no text is passed
  (LinkedIn ignores it).
- `README.md`: short **About the author** section — name, one line (GMBA student at Imperial who
  built this to learn strategy by building it), LinkedIn link, note that the repo is built in the
  open.

### 4. Repo rename + public + protections

Order matters; each step verified before the next:

1. Rename `RoyBenjamin/strategy` → `RoyBenjamin/strategy-board` (`gh repo rename`); GitHub
   redirects the old URL.
2. Update the local git remote to the new URL.
3. Flip visibility to public (`gh repo edit --visibility public`). History already audited: no env
   files, no `.claude/`, no secrets ever committed; GPL-3.0 license present.
4. Branch protection on `main`: block force-pushes and deletion; **no** required reviews (sole
   maintainer).
5. Enable secret scanning **push protection** (scanning itself is automatic on public repos).
6. Verify Vercel still deploys (its GitHub integration tracks the repo ID across renames) and that
   the site is unchanged.

### 5. Custom domain (user-assisted)

- In the Vercel dashboard: project `strategy` → Settings → Domains → add
  `play-strategy.roybenjamin.com`; Vercel displays the CNAME target.
- Roy adds that CNAME at roybenjamin.com's DNS provider.
- Verified with `curl -sI https://play-strategy.roybenjamin.com` once propagated. The PR can merge
  before propagation completes — og tags are inert strings until then.

## Error handling

- `mountByline()` is append-only DOM; no failure modes beyond absence of `document.body` (modules
  are deferred — body exists).
- The LinkedIn share anchor is a plain link; no JS failure path.
- Meta tags are inert content.
- Repo operations are sequenced so a failure at any step leaves a working (private, old-name) repo;
  nothing on the site references the repo URL until the byline ships in the same PR.

## Verification

1. `node --test` (11 tests) still passes — nothing tested is touched.
2. Browser: byline renders on hub + a game of each type; links open correct profiles in new tabs;
   "Share on LinkedIn" opens the share dialog with the challenge URL.
3. `curl` the deployed pages' heads post-merge to confirm meta; paste a game link into a LinkedIn
   post composer to confirm the card (title, description with byline, board image).
4. `gh repo view` confirms name/visibility; `gh api` confirms protection; a fresh incognito visit
   confirms the repo is browsable and the site deploy URL still serves.
