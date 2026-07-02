# 🎯 Five Forces Analyzer — Spec

**Session:** 2 · Competitive analysis: the traditional view
**Game style:** Interactive framework

## 🎓 Learning goal
Internalise that **industry structure drives profitability**: the same firm can thrive or struggle
depending on the configuration of the five forces. Build intuition for which forces matter most in a
given industry.

## 📚 Strategy framework / theory
Porter's **Five Forces** (1979): competitive rivalry, threat of new entrants, threat of substitutes,
bargaining power of buyers, bargaining power of suppliers. Stronger forces transfer value away from
incumbents, lowering the industry's profit potential.

## 🕹️ Mechanics
Five sliders, one per force, each rated 0 (weak) → 100 (strong). Adjusting any slider instantly
recomputes an **industry attractiveness** gauge and a ranked, plain-English reading of the profile.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** five force strengths (0–100).
- **Output:** `attractiveness = 100 − mean(forces)`, shown 0–100 with a traffic-light gauge plus a
  verdict and per-force commentary (strongest forces surfaced first).

## 🏆 What "good strategy" looks like here
Recognising that attractiveness is structural, not effort-based; identifying the **binding force(s)**
and reasoning about how a firm could weaken them (raise barriers, differentiate to escape rivalry,
reduce buyer/supplier concentration).

## ✅ Status / TODO
- [x] Playable
- [ ] Add weighting so the user can mark forces as more/less decisive for their industry
- [x] Preset industries (airlines, pharma, SaaS, grocery) to load example profiles
