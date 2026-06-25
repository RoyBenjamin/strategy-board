# 🐸 Trade Routes — Spec

> Target repo path: `sessions/session-08-internationalisation/trade-routes/`. Engine: **framework** (viridian). Uses `arcade.js` (lane movement) + `ui.js`. Has a **turn-based fallback** if real-time proves fiddly.

**Session:** 8 · Strategies for internationalisation
**Game style:** Lane-crossing arcade (framework) · **Retro homage: _Frogger_ (1981)**

## 🔒 Constraints
No AI/API/network/audio files. Hazard timing scripted + local RNG. Offline.

## 🎓 Learning goal
*Feel* that successful international expansion means **matching strategy, entry mode and timing to the market** — balancing **global integration vs local responsiveness**, and reading entry barriers and timing windows rather than just charging in.

## 📚 Strategy framework / theory
Motives for internationalisation; the **integration–responsiveness framework** (international / multidomestic / global / transnational); **entry modes** (export, license, JV, wholly-owned); **where & when to enter** (location factors, first-mover vs follower). Grounded in the **Zara** case.

## 🕹️ Mechanics
Guide your firm from "home market" (bottom) across hazard lanes to "established abroad" (top).

- **Pre-run choice — your strategy posture:** place yourself on the **I–R grid**. This sets your craft's stats: a **Global** posture moves fast in straight lines but can't dodge local hazards; **Multidomestic** is nimble/adaptive but slow; **Transnational** is balanced but costly; **International** is cheap but fragile.
- **Pick an entry mode** = your "vehicle," granting an ability: **Export** (quick hop, low commitment, can be knocked back), **License** (skip a lane but share the payoff), **JV** (a local partner clears one hazard for you), **Wholly-owned** (slow but banks the most value if you arrive intact).
- **Lanes are entry barriers:** tariffs/regulation, cultural distance, entrenched local rivals, and a moving **timing window** (a gap that represents the right moment to enter — too early = empty market, too late = squashed by first-movers).
- Cross successfully → **capture the market** (score by value captured net of commitment cost). Mis-timed or posture-mismatched → knocked back a lane or lose a life.
- Multiple markets = multiple levels (e.g. a nearby culturally-close market, then a distant one where responsiveness matters more — the Zara dilemma).

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** I–R posture + entry mode (pre-run); move up/left/right/wait (arrows) to time the lanes.
- **Model:** `arrivalValue = marketSize × fit(posture, market) − commitmentCost(mode)`; `fit` high when posture matches the market's integration/responsiveness demand; timing window multiplies (first-mover bonus vs late-entry penalty). Wrong mode for the barrier = blocked.
- **Output:** value captured per market, a posture/mode "fit" readout, and an end verdict (*"Transnational done right — integrated yet locally responsive, like Zara"* vs *"Global rigidity got squashed by local rivals"*).

## 🏆 What "good strategy" looks like here
Match posture **and** entry mode **and** timing to the specific market; respect cultural/regulatory distance; enter in the window, not too early or late.

## ♿ / 📱 Notes
Keyboard-first; **turn-based fallback:** lanes advance on each move/“wait” key instead of real-time, preserving timing decisions without reflex pressure. Reduced-motion → turn-based automatically.

## ✅ Status / TODO
- [ ] I–R posture + entry-mode selection sets craft stats/abilities
- [ ] Lane hazards (barriers) + moving timing window
- [ ] Multi-market levels (Zara-style near vs far)
- [ ] Real-time + turn-based fallback
- [ ] Debrief: I–R framework, entry modes, where/when to enter

## games.json entry
```jsonc
{
  "title": "Trade Routes",
  "emoji": "🐸",
  "type": "framework",
  "description": "Cross the barriers into foreign markets — match strategy, entry mode and timing or get squashed.",
  "path": "sessions/session-08-internationalisation/trade-routes/index.html",
  "status": "ready"
}
```
