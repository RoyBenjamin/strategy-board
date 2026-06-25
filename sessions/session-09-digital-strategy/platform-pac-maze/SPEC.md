# 🟡 Platform Pac-Maze — Spec

> Target repo path: `sessions/session-09-digital-strategy/platform-pac-maze/`. Engine: **simulation** (vermilion). Uses `arcade.js` (grid maze) + `ui.js`. Has a **turn-based (grid-step) fallback**.

**Session:** 9 · Digital strategy
**Game style:** Maze collect-'em-up · **Retro homage: _Pac-Man_ (1980)**

## 🔒 Constraints
No AI/API/network/audio files. Ghost movement = simple deterministic chase/scatter heuristics (classic Pac-Man style), not AI. Offline.

## 🎓 Learning goal
*Feel* how digital strategy differs: value comes from **network effects / increasing returns** — each user/connection makes the platform more valuable — and from **capturing** value via platform position, while **disruptors** (and channel conflict) chase you. Pivots (open API, multi-homing, envelopment) change the game.

## 📚 Strategy framework / theory
Digital value **creation & capture**, **network effects / increasing returns**, **platform vs pipeline**, and the qualitative shifts in the digital era (Adner/Puranam/Zhu; Furr/Ozcan/Eisenhardt). Grounded in the **Just Eat / Takeaway.com** case.

## 🕹️ Mechanics
Navigate a maze; dots are **users/data nodes**.

- **Network-effect multiplier:** the more *connected* nodes you collect (adjacent pickups build a "network"), the higher your **score multiplier grows** — increasing returns. Breaking the chain resets the multiplier (value migrates away).
- **Ghosts = disruptors:** an entrant platform, an incumbent fighting back, channel conflict, and "commoditisation." They chase using classic scatter/chase patterns.
- **Power pellets = platform pivots:** temporary power to **envelop** (eat) a disruptor — represents opening an API, enabling multi-homing, or bundling an adjacent service. Limited; choosing *when* to pivot is the decision.
- **Capture zones:** some corridors are "value capture" (you bank the multiplier) vs "value creation only" (you grow the network but a disruptor can still take it). The tension: grow vs capture.
- Clear the board (tip into critical mass / winner-take-most) before disruptors erode your network. Score = value captured × network multiplier.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** move (arrows/WASD); pivots trigger on power-pellet pickup; timing is the choice.
- **Model:** `multiplier` rises with consecutive connected pickups, decays when chain breaks or a disruptor crosses your network; `score += nodeValue × multiplier` only in capture zones. Pivot = brief disruptor-vulnerability window. Board tips to "winner-take-most" at a node threshold → big bonus.
- **Output:** live multiplier (network strength), captured value, board %, and a verdict (*"Hit critical mass — network effects locked in"* vs *"Created value but a disruptor captured it"*).

## 🏆 What "good strategy" looks like here
Build **connected** network density, **capture** (don't just create) value, and time pivots to fend off disruptors and reach critical mass — the digital logic of increasing returns and winner-take-most.

## ♿ / 📱 Notes
Keyboard-first; pause; **grid-step fallback** (move one cell per keypress, ghosts step too) removes reflex pressure while keeping the routing decisions. Reduced-motion → grid-step.

## ✅ Status / TODO
- [ ] Maze + dots; player movement; classic ghost scatter/chase
- [ ] Connected-pickup network multiplier + decay
- [ ] Power-pellet pivots; capture vs creation zones; critical-mass tip
- [ ] Real-time + grid-step fallback
- [ ] Debrief: network effects / value capture; Just Eat tie-in

## games.json entry
```jsonc
{
  "title": "Platform Pac-Maze",
  "emoji": "🟡",
  "type": "simulation",
  "description": "Grow a connected network of users, capture the value, and pivot to fend off disruptors before they erode it.",
  "path": "sessions/session-09-digital-strategy/platform-pac-maze/index.html",
  "status": "ready"
}
```
