# ⚖️ Stuck in the Middle? — Spec

**Session:** 5 · Cost-based competitive advantage and differentiation
**Game style:** Turn-based decision simulation (8 quarters, one move per quarter)

> Replaces the arcade game **Margin Invaders** (Space Invaders homage): reflex play crowded out the
> strategy thinking. Same learning goal, now delivered through deliberate choices.

## 🎓 Learning goal
Internalise that competitive advantage is a **defendable gap between Willingness to Pay (WTP) and
cost** — and that the two engines for widening it (cost leadership vs differentiation) pull against
each other, so **coherent commitment beats hedging**. Straddling both is how an incumbent ends up
"stuck in the middle" when a focused entrant attacks.

## 📚 Strategy framework / theory
The **value stick** (WTP − cost = value created; price divides it) and Porter's **generic
strategies**. Grounded in the session's **Sky Airline vs JetSMART** case: you play Sky, positioned
between full-service **LATAM** and ultra-low-cost **JetSMART** (enters Q3).

## 🕹️ Mechanics
- 8 scripted quarters, each with an **event** (JetSMART's entry, fuel shock, LATAM counter-attack,
  recession…) and **four moves**. Every move shifts your WTP and cost; each is tagged to a lane
  (`cost` / `diff` / `both` / `hold`).
- **Coherence engine (the core mechanic):** repeating your dominant lane earns a compounding bonus
  (experience curve / reputation); switching lanes triggers a **whiplash penalty** (−2 WTP, +1 cost);
  "bit of both" moves always pay a straddle penalty. Trap moves (fare-matching, value-destroying
  cuts) are included with explanatory feedback.
- **Value sticks** for all three firms are drawn live (WTP / price / cost segments); price is set at
  cost + ½·wedge, so margin is visible as a slice of the wedge.
- Rivals drift on a script: LATAM creeps premium (+2 WTP, +1.5 cost per quarter); JetSMART's cost
  floor falls −1.5 per quarter after entry.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** one move choice per quarter.
- **Model:** `wedge = WTP − cost`; market share = softmax(wedge / 12) across active firms;
  `profit = share × market × wedge × ½` (you keep half the wedge; price wars keep 20%, surcharges
  65% for one quarter). Cumulative profit charted for all three firms.
- **Output:** per-quarter feedback (why the move widened/narrowed the wedge + quarter economics),
  and an end verdict: **Committed cost leader** / **Clear differentiator** / **Coherent but
  unfinished** / **Stuck in the middle** (triggered by ≥3 lane switches or a thin final wedge).

## 🏆 What "good strategy" looks like here
Choose a lane early and deepen it every quarter — even when the other lane's move looks locally
attractive. Recognise the traps: price cuts without a cost advantage, cost cuts that destroy more
WTP than they save, and premium spending mistimed into a recession.

## ✅ Status / TODO
- [x] Playable: 8 quarters, coherence/whiplash engine, live value sticks, profit chart, verdicts
- [ ] Optional second scenario (retail or hotels) reusing the same engine
