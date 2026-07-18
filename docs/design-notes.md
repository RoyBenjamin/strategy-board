# 🎨 Design notes — working record

A scratchpad for the visual direction, so future passes don't relitigate settled choices or drift
back into generic defaults. (Conventions live in `DESIGN.md`; this is the *why*.)

## Direction: "The Strategy Board"
Strategy's own vernacular is the **grid** — 2×2 matrices (BCG, Ansoff, integration–responsiveness)
and game-theory **payoff tables**. The identity makes that literal: a graph-paper field, sessions as
**coordinates**, and a hero **2×2 that argues the product** (active + memorable = playing it).

## Defaults deliberately avoided
The first build was AI-default look #2 (near-black bg + one bright accent). This refactor rejects all
three common AI looks:
- ❌ warm cream + serif + terracotta → using a **cool** drafting paper, not cream.
- ❌ dark + single acid accent → light field, **three** print spots that *encode* meaning (type).
- ❌ broadsheet/newspaper → not dense columns; grotesque wordmark + matrix carry it.

## Choices to keep
- Spot colours **mean** something: framework=viridian, simulation=vermilion, quiz=cobalt. Don't add a
  4th game type without picking a 4th deliberate colour.
- Boldness is spent in **one** place — the hero matrix. Keep cards/panels quiet.
- Mono is the "data voice": coordinates, labels, scores, buttons. Prose serif for reading.
- Slider thumbs are rotated squares (drafting/plotting feel) — a small signature detail.
- A faint page-load reveal on the matrix cells (respecting reduced-motion).

## The appeal pass
- **How-to card → mission strip.** The old full-height instructions card competed with the game for
  attention on every load, including replays. The fix keeps the sandwich (goal primes before play,
  debrief transfers after) but only shows the one-line goal by default; steps, playing-well and the
  strategy idea move into a collapsed `<details>` "How to play". Content demoted, not deleted — nobody
  loses the teaching, returning players just aren't forced to re-read it.
- **Compressed feedback** follows the same instinct: `feedbackBlock()` shows one bold verdict line with
  the reasoning behind a "Why?" details, instead of a wall of explanation dumped on every move.
- **Share + progress, zero-backend on purpose.** A result becomes a URL (`#c=<base64url payload>`) and
  a localStorage entry — no accounts, no server, nothing to run or pay for. It's just enough of a hook
  (challenge a classmate, see a `✓ played` stamp on the hub) to invite a second play, without turning a
  teaching tool into a product with infrastructure to maintain.

## Ideas not yet taken (for later)
- Plot the live games onto a real strategy 2×2 (e.g. "looking out ↔ looking in") instead of/below the
  board list.
- Per-session accent drawn from the dominant game type on that shelf.
