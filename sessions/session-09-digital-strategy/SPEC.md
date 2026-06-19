# 📱 Network Effects / Platform Tipping (planned) — Spec

**Session:** 9 · Digital strategy
**Game style:** Decision simulation
**Status:** 🚧 Planned

## 🎓 Learning goal
Experience **network effects** and **tipping**: how a platform's value to one side grows with the
other side, why early subsidies matter, and how a market can flip to winner-take-most.

## 📚 Strategy framework / theory
Two-sided markets, direct & indirect network effects, chicken-and-egg / launch strategies, multi-
homing and switching costs.

## 🕹️ Mechanics (proposed)
Player runs a platform: set prices/subsidies for each side each period against a rival platform.
A growth model with network effects determines adoption; watch the market tip (or fail to ignite).

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** per-side pricing/subsidy and investment each period.
- **Model:** adoption with cross-side network effects + competition.
- **Output:** users per side over time, market share, cumulative profit; tipping visualised.

## 🏆 What "good strategy" looks like here
Subsidising the harder-to-get side, igniting the flywheel before the rival, and managing the burn so
you reach critical mass without running out of cash.

## ✅ Status / TODO
- [ ] Build it — can reuse `assets/js/sim.js` (`LineChart`) for the time series
