# 👾 Margin Invaders — Spec

> **🎯 THE ARCADE TRIAL.** Build this first (after `arcade.js`) to test whether a real-time retro game teaches strategy well. Refines/supersedes the earlier "Value Stick" idea.
> Target repo path: `sessions/session-05-cost-and-differentiation/margin-invaders/`. Engine: **simulation** (vermilion). Uses `assets/js/arcade.js` + `ui.js`.

**Session:** 5 · Cost-based competitive advantage and differentiation
**Game style:** Real-time arcade (decision simulation) · **Retro homage: _Space Invaders_ (1978)**

## 🔒 Constraints
No AI, no API keys, no third-party, no network, no audio files. Invader waves are scripted + light `Math.random()`. Offline.

## 🎓 Learning goal
*Feel* that competitive advantage is a **defendable gap between Willingness to Pay (WTP) and cost** — and that you survive waves of attackers by **committing to one position** (cost leadership *or* differentiation), because spreading yourself across both leaves the gap too thin to defend ("stuck in the middle").

## 📚 Strategy framework / theory
The **value stick** (WTP − Cost = value created) and Porter's **generic strategies**. Grounded in the session's "Division of value" / "Added value" illustrations and the **Sky Airline vs JetSMART** low-cost-entrant problem. Key idea: price only divides the gap; advantage is *creating and defending* a bigger gap than rivals.

## 🕹️ Mechanics
You are the incumbent firm at the bottom of the screen; **descending invaders are entrants** attacking your market.

- **Your gap = your shield.** A bar shows your current **WTP − Cost** wedge. Taking hits (entrants reaching your price line) shrinks it; it is also your life total.
- **Two fire modes (the trade-off), toggled with `Z`/`X` or `←/→`-selected:**
  - 🟢 **COST CUTS** — lowers your cost line; **destroys low-cost invaders** (the cheap me-too entrants) efficiently, but each cut nudges your **WTP ceiling down** (you look generic).
  - 🔵 **DIFFERENTIATION** — raises WTP; **destroys premium/imitator invaders**, but each raise nudges your **cost floor up**.
- **Heat/energy limit:** you can't spam both. A cooldown (or shared "focus" meter) means trying to fire both modes every wave overheats → you clear nothing well → the **stuck-in-the-middle** state (shrinking gap, "STUCK IN THE MIDDLE!" banner, score multiplier collapses).
- **Waves escalate.** Early waves are mixed; later waves are dominated by one invader type (e.g. an **ultra-low-cost JetSMART wave**), so a committed cost-leader walks it while a straddler dies. A boss wave = a named entrant.
- **Move** left/right with arrows/`A`/`D`; **fire** with `Space`. `P` pause, `M` unmute.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** move; fire; mode toggle (cost vs differentiation).
- **Model (local, deterministic-ish):**
  - `gap = WTP − Cost` (start e.g. WTP 120, Cost 70 → gap 50). Hit ⇒ `gap −= damage`. `gap ≤ 0` ⇒ game over.
  - Cost-cut shot: `Cost −= a`; kills `lowcost` invader in 1 hit, `premium` in 3. Diff shot: `WTP += a`; reverse.
  - Position drift: sustained one-mode play pushes you toward a clean **Cost Leader** or **Differentiator** identity → **score multiplier ×1.5**. Mixed play (both modes within a short window) → multiplier →1.0 and a stuck penalty.
  - `score += killValue × multiplier`; killValue higher for the *correct* weapon vs that invader type.
  - **Demand check each wave:** if `gap` stays wide *and* coherent, a "customers retained" bonus; if you've drifted to parity (`gap` small), entrants break through faster.
- **Output:** live gap/shield bar, score, lives (= gap), wave number, multiplier, and an end screen verdict: *"Clear cost leader — JetSMART couldn't undercut you"* / *"Premium differentiator — you defended WTP"* / *"Stuck in the middle — squeezed from both sides."*

## 🏆 What "good strategy" looks like here
Pick a lane and commit: a wide gap defended by **one** consistent weapon beats reactive flailing. The player should leave feeling *why* straddling fails and how a low-cost entrant punishes an incumbent who hasn't chosen.

## ♿ / 📱 Notes
Fully keyboard-playable; pause; `prefers-reduced-motion` removes screen-shake/flash and can slow wave speed. Laptop-first; needs a focusable canvas.

## ✅ Status / TODO
- [ ] Canvas + `arcade.js` loop; player movement + firing
- [ ] Two weapons, invader types, wave director with escalating/boss waves
- [ ] Gap-as-shield + stuck-in-the-middle state + multiplier
- [ ] End verdict mapped to the position you converged on
- [ ] Debrief panel: value stick + generic strategies + Sky Airline tie-in

## games.json entry
```jsonc
{
  "title": "Margin Invaders",
  "emoji": "👾",
  "type": "simulation",
  "description": "Defend your WTP–cost gap against waves of low-cost and premium entrants — commit to a position or get squeezed.",
  "path": "sessions/session-05-cost-and-differentiation/margin-invaders/index.html",
  "status": "ready"
}
```
