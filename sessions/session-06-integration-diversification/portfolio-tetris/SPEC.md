# 🧱 Portfolio Tetris — Spec

> Target repo path: `sessions/session-06-integration-diversification/portfolio-tetris/`. Engine: **framework** (viridian). Uses `arcade.js` (grid + falling cadence) or DOM grid; `ui.js`.
> Refines the planned S6 game.

**Session:** 6 · Vertical integration and diversification
**Game style:** Falling-block puzzle (framework) · **Retro homage: _Tetris_ (1984)**

## 🔒 Constraints
No AI/API/network/audio files. Piece sequence from local RNG. Offline.

## 🎓 Learning goal
*Feel* that adding businesses only creates value when they **fit** — when the parent makes them "better off" and has a real ownership/parenting advantage. Pieces that fit clear lines (synergy); pieces forced in for growth's sake stack into a teetering, low-value conglomerate ("di-worse-ification").

## 📚 Strategy framework / theory
Vertical integration tests (**Porter's three tests; better-off + ownership tests**), diversification logic, and portfolio tools (**BCG matrix**, **GE-McKinsey**, **Ashridge parenting fit**). Grounded in the **Ferrero backward-integration** and **Vista Outdoor diversification** cases.

## 🕹️ Mechanics
Blocks fall into a board whose columns/rows are a **portfolio map** (e.g. BCG: x = relative market share, y = market growth; or Ashridge fit).

- Each falling block is a **candidate business/acquisition** with attributes: cash-flow (generator/user), relatedness to your core, and a "fit" tag.
- **Gate before you place:** a quick 2-question check (the better-off test: *does the parent add value?* and the ownership test: *must you own it, vs ally/contract?*). Pass → the piece is "cleared for acquisition"; fail → it greys out and you should let it pass (walk away) — forcing a bad-fit piece in adds **junk rows**.
- **Clearing:** a row of **well-fitting, balanced** businesses (mix of cash cows funding stars, all parent-fit) **clears** for a value bonus — the portfolio stays lean. Mismatched rows (all cash-users, or unrelated conglomerate sprawl) don't clear and raise the stack.
- **Vertical-integration pieces** are special "supplier/distributor" blocks that only add value if they connect to your existing chain (adjacency) **and** pass the three tests; otherwise they're rigidity that you can't easily remove.
- **Game over:** the stack tops out — the **conglomerate discount** / overstretch. Score = cumulative portfolio value.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** move/rotate/drop piece (arrows + Space); accept/decline the gate (Y/N).
- **Model:** `pieceValue = base × fitMultiplier`; `fitMultiplier` from better-off×ownership (and adjacency for VI pieces). Balanced cleared row → `+synergyBonus`. Forced bad-fit placement → `+junkRow` (raises stack, no value). Walking away from a failed-gate piece → small "discipline" bonus.
- **Output:** score (portfolio value), stack height (overstretch meter), per-piece feedback ("Cash cow — funds your stars" / "Unrelated & no parenting advantage — walk away"), end verdict on portfolio coherence.

## 🏆 What "good strategy" looks like here
Acquire only what you can make **better off** and genuinely need to **own**; balance cash generators and users; keep the portfolio coherent. Growth-for-growth's-sake tops out the stack.

## ♿ / 📱 Notes
Keyboard-first; pause; reduced-motion disables fast-drop animation. The "gate" keeps it cerebral, not twitchy.

## ✅ Status / TODO
- [ ] Board as portfolio map; falling pieces with attributes
- [ ] Better-off/ownership gate; VI adjacency pieces
- [ ] Line-clear = balanced+fit; junk rows for forced bad fits
- [ ] Verdict + debrief: VI tests, BCG/Ashridge, Ferrero/Vista tie-ins

## games.json entry
```jsonc
{
  "title": "Portfolio Tetris",
  "emoji": "🧱",
  "type": "framework",
  "description": "Drop businesses into your portfolio — only well-fitting, parent-advantaged pieces clear; sprawl tops you out.",
  "path": "sessions/session-06-integration-diversification/portfolio-tetris/index.html",
  "status": "ready"
}
```
