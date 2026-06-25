# ⚔️ Winner's Curse — Spec

> Target repo path: `sessions/session-07-ma-and-alliances/winners-curse/`. Engine: **simulation** (vermilion). Uses `sim.js` `LineChart` + `ui.js` (no arcade engine needed).
> Refines the planned "Deal or Alliance?" into a round-based simulation with a retro game-show skin.

**Session:** 7 · Mergers, acquisitions and alliances
**Game style:** Round-based decision simulation · **Retro homage: 80s TV bidding game-show (_The Price Is Right_ "Contestants' Row" energy) on an arcade board**

## 🔒 Constraints
No AI, no LLMs, no API keys, no third-party, no network, no audio files. **Rival bidders are simple local heuristics** (noisy signal × fixed shade) via `Math.random()`. Offline.

## 🎓 Learning goal
*Feel* why most acquisitions destroy value for the acquirer: in a contested bid, the winner is usually whoever most **over-estimated** the target, so winning often means overpaying — the **winner's curse**. Learn to **shade your bid below your estimate**, shade *more* as rivals multiply, and **ally** when value is uncertain.

## 📚 Strategy framework / theory
**Common-value auctions / winner's curse** applied to M&A; "why M&A fails to create value" (ex-ante overpayment + ex-post integration), echoing **Daimler–Chrysler** and the **Microsoft–Activision** price debate and the live-class **jar-of-coins** bid. Second strand: **acquire vs ally** (Dyer, Kale & Singh) — ally when synergies are uncertain/relationship-specific.

## 🕹️ Mechanics
Each round = one takeover target presented "game-show" style.

1. **Signal.** True value `V` is hidden; you see a **noisy estimate** `signal = V + noise`, the **synergy type**, and the **number of rival bidders `n`**.
2. **Bid.** A `slider()` sets your bid as **% of your signal** (50–120%). `n` rival bots bid their own noisy, lightly-shaded signals. A short countdown adds drama (no twitch skill — you can lock early).
3. **Resolve.** Highest bid wins, pays its bid (first-price). `V` is revealed. **Acquirer value = V − price** (negative → big red **"CURSED"** stamp + buzzer). Not winning = payoff 0 (you walked — often correct).
4. **Acquire vs Ally.** On flagged rounds, choose **ALLY** instead: capped payoff, no overpayment/integration risk — wins in expectation on high-uncertainty / relationship-specific targets.
5. **Track.** A `LineChart` plots **cumulative acquirer value** across ~6–8 rounds; `n` and noise rise so you must shade harder. Side stats: win-rate, average overpayment.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** bid % slider; Acquire / Ally / Walk per round.
- **Model (local RNG):** `V ~ U(40,160)`; `signal = V + N(0,σ)`; rival `bid_i = signal_i × shade_i`. You: `bid = signal × pct`; winner = max bid; `acquirerValue = win ? V − price : 0`; optional `integrationDrag` on "culture-clash" rounds (Daimler–Chrysler nod). **Ally** payoff `= α·max(0, V − costBase)`, `α≈0.4`. Rational benchmark bid shades below signal and more as `n` rises — shown in round feedback.
- **Output:** per-round reveal (V vs price, cursed?), cumulative-value chart, win-rate / avg-overpay, closing verdict (*"Disciplined — you walked from the cursed deals"* vs *"Serial overpayer"*).

## 🏆 What "good strategy" looks like here
Bid **below** your estimate, walk away from hot multi-bidder auctions, and **ally** when value is uncertain. Winning every auction is a red flag; discipline (and allying) is where acquirer value comes from.

## ♿ / 📱 Notes
Mouse + keyboard; countdown is optional drama, never a skill gate; reduced-motion calms the stamp/flash.

## ✅ Status / TODO
- [ ] Round loop (signal → bid → reveal → cumulative chart)
- [ ] Rival bots scale with `n`; σ rises across rounds
- [ ] Acquire/Ally/Walk options; integration-drag rounds
- [ ] Rational-shading feedback vs player's bid
- [ ] Debrief: winner's curse + acquire-vs-ally; Microsoft–Activision / Daimler–Chrysler tie-ins

## games.json entry
```jsonc
{
  "title": "Winner's Curse",
  "emoji": "⚔️",
  "type": "simulation",
  "description": "Bid for takeover targets against rivals — overpay and you're cursed; sometimes you should ally instead.",
  "path": "sessions/session-07-ma-and-alliances/winners-curse/index.html",
  "status": "ready"
}
```
