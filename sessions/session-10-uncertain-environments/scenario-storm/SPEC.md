# ☄️ Scenario Storm — Spec

> Target repo path: `sessions/session-10-uncertain-environments/scenario-storm/`. Engine: **simulation** (vermilion). Uses `arcade.js` (free-flight canvas) + `ui.js`. Has a **wave/turn-based fallback**.

**Session:** 10 · Strategy in uncertain environments
**Game style:** Free-flight survival arcade · **Retro homage: _Asteroids_ (1979)** (with a _Missile Command_ defend-mode option)

## 🔒 Constraints
No AI/API/network/audio files. Shocks spawn from local RNG within scripted "uncertainty levels." Offline.

## 🎓 Learning goal
*Feel* that there is **no single best strategy** under uncertainty — you must **match your strategy style to the environment** (how predictable? how malleable?), and the **level of residual uncertainty** dictates whether to plan, adapt, shape, or commit. Scenario planning and agility are how you survive shocks.

## 📚 Strategy framework / theory
**"Your Strategy Needs a Strategy"** (Reeves et al.) — the five styles: **Classical, Adaptive, Visionary, Shaping, Renewal** on **predictability × malleability**; **levels of residual uncertainty** (Courtney/Kirkland/Viguerie); **scenario planning**; **organisational agility**. Grounded in the session's strategy-palette and residual-uncertainty material.

## 🕹️ Mechanics
You pilot a firm through a storm of incoming **shocks** (asteroids = demand shifts, tech disruptions, regulation, shocks).

- **Diagnose first:** read two gauges — **Predictability** and **Malleability** of this environment — and pick a **Strategy Style**. The style sets your ship's controls:
  - **Classical** (predictable, can't change it): heavy, accurate, slow — great in calm fields, fatal in chaos.
  - **Adaptive** (unpredictable, can't change it): fast turning, short-range, thrives on dodging many small shocks.
  - **Visionary** (predictable, you can shape it): one big committed shot — win big if your read is right.
  - **Shaping** (unpredictable, you can shape it): emit a "platform field" that bends shocks to your advantage (orchestrate an ecosystem).
  - **Renewal** (severe/resource-constrained): a survival mode — shields up, conserve, then pivot.
- **Residual-uncertainty level (1–4)** = asteroid density/visibility (level 4 = fog, big "true ambiguity" rocks). The **wrong style for the field** means your controls fight you; the **right style** deflects/exploits shocks.
- **Scenario-planning power:** spend a meter to briefly **reveal future branches** (incoming spawn paths) — rewards anticipating rather than reacting.
- **Agility:** mid-game the environment can *shift* (predictability drops); a flexible player **re-selects style** (at a cost) — punishing rigidity, rewarding strategic agility.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** style choice (pre-run + mid-run re-select); thrust/rotate/fire (arrows + Space); scenario-reveal (key).
- **Model:** `survivalValue` accrues per second alive + shocks neutralised; `styleFit = match(style, {predictability, malleability})` scales control effectiveness and damage taken; residual-level scales shock rate/visibility; scenario-reveal trades meter for foresight; an environment-shift event rewards timely re-selection. Mismatch ⇒ rapid damage.
- **Output:** survival score, current style-fit readout, residual-uncertainty level, and a verdict (*"Adaptive in a turbulent field — you rode the shocks"* vs *"Classical plan shattered on contact with uncertainty"*).

## 🏆 What "good strategy" looks like here
Diagnose the environment honestly, pick the **matching** style, use scenario planning to anticipate, and stay **agile** when conditions shift. The losing move is one fixed playbook applied to every environment.

## ♿ / 📱 Notes
Keyboard-first; pause; **wave/turn-based fallback** = discrete shock waves you answer with a style/action choice (no free-flight reflex). Reduced-motion → fallback, no flashing.

## ✅ Status / TODO
- [ ] Ship flight + shocks via `arcade.js`; five style control-sets
- [ ] Predictability×malleability diagnosis; residual-level density
- [ ] Scenario-reveal meter; mid-game environment shift + re-select
- [ ] Real-time + wave/turn-based fallback
- [ ] Debrief: strategy palette + residual uncertainty + scenario planning

## games.json entry
```jsonc
{
  "title": "Scenario Storm",
  "emoji": "☄️",
  "type": "simulation",
  "description": "Diagnose the environment, pick the matching strategy style, and survive a storm of uncertain shocks.",
  "path": "sessions/session-10-uncertain-environments/scenario-storm/index.html",
  "status": "ready"
}
```
