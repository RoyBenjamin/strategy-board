# 🧠 VRIO Scenarios — Spec

**Session:** 4 · Resources and capabilities
**Game style:** Quiz / scenario

## 🎓 Learning goal
Apply the **VRIO** decision chain to classify a resource's competitive implication, and learn to
spot the **binding constraint** — the first test a resource fails.

## 📚 Strategy framework / theory
Resource-Based View (Barney). A resource yields **sustained** advantage only if it is **V**aluable,
**R**are, costly to **I**mitate, and the firm is **O**rganised to exploit it. Failing each gate maps
to: disadvantage → parity → temporary advantage → (unrealised) advantage.

## 🕹️ Mechanics
Ten scenarios, each isolating one VRIO link — including the dynamic cases the session emphasises:
value decaying when the context shifts (the Klöckner problem), rarity arising from resource
*combinations*, imitation-by-hiring (mobile star talent), and organisation that destroys value after
an acquisition. Player picks the best classification; the engine scores the answer and shows an
explanation tying the scenario back to the framework. Reusable: built on the shared `quiz.js`
engine — add questions by editing the `questions` array in `game.js`.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** one multiple-choice answer per scenario.
- **Output:** running score, per-question feedback, and a final percentage with a verdict — plus a
  per-gate breakdown (V / R / I / O) that names the player's **weakest gate**.

## 🏆 What "good strategy" looks like here
Reasoning through the gates in order (Value first), distinguishing *temporary* from *sustained*
advantage via imitability, and recognising that organisation (the "O") is what converts a great
resource into realised performance.

## ✅ Status / TODO
- [x] Playable with 10 scenarios (incl. capability-lifecycle / resource-vulnerability cases)
- [x] Tag questions by gate (V/R/I/O) and report which gate the user struggles with
- [ ] Add a "build your own VRIO table" mode for a chosen company
