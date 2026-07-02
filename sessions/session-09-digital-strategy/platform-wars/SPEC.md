# 📱 Platform Wars — Spec

**Session:** 9 · Digital strategy
**Game style:** Turn-based resource-allocation simulation (8 quarters)

> Replaces the arcade game **Platform Pac-Maze** (Pac-Man homage): maze reflexes drowned out the
> platform economics. Same learning goal, now the network effects are the controls.

## 🎓 Learning goal
Feel how digital/platform competition differs: value lives in the **network** (each side makes the
platform better for the other), growth compounds (**increasing returns → winner-take-most**), and
**value capture taxes value creation** — the take rate turned up too early reverses the flywheel;
turned up too late, you built the network for someone else.

## 📚 Strategy framework / theory
Two-sided **network effects**, platform vs pipeline, critical mass / tipping, and digital value
creation vs capture (Adner, Puranam & Zhu's qualitative shifts). Grounded in the **Just Eat /
Takeaway.com** case — including the consolidation endgame when nobody tips the market.

## 🕹️ Mechanics
- You run **DishDash** against funded rival **Foodio** for 8 quarters. Per quarter: split a
  **10-point budget** across 🍽️ restaurant recruitment (supply), 📣 diner promos (demand) and
  🛡️ product moat; set the **take rate** (10–30%).
- **Model:** diner growth is throttled when selection is thin (restaurants per diner — the
  cross-side constraint); restaurant joins scale with diner traffic; order frequency rises with
  selection (increasing returns in GMV); take rate above ~18–20% drives restaurant defection;
  moat cuts churn and absorbs shocks. Past 60% share (from Q5) the market **tips** and the rival
  decays.
- **Scripted events:** Q2 rival war chest, Q4 discount war (moat or demand spend absorbs it),
  Q5 restaurant fee revolt (punishes a high take rate, rewards a low one), Q7 chains launch their
  own apps (moat check).

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** three budget sliders (≤10 total) + take-rate slider per quarter.
- **Output:** quarterly report naming the binding constraint and the cause of every gain/loss;
  live stats (diners, restaurants, share, cumulative profit) and a you-vs-rival diner chart.
- **Verdicts:** **Platform king** (tipped + profitable) / **Winner-take-most, bill to follow** /
  **Profitable — expect a merger call** (the Just Eat/Takeaway ending) / **Created value, captured
  none** / **Squeezed out**.

## 🏆 What "good strategy" looks like here
Fund the binding side of the network, keep the capture dial low while the flywheel spins up,
build moat before the discount war, and monetise only once the network is defensible.

## ✅ Status / TODO
- [x] Playable: budget/take-rate loop, cross-side model, events, tipping, five verdicts
- [ ] Optional: a "sell/merge now" mid-game offer to price the consolidation decision
