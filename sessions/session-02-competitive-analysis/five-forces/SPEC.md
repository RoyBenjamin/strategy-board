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
Two modes:
- **🧪 Sandbox** — five sliders, one per force, each rated 0 (weak) → 100 (strong). Adjusting any
  slider instantly recomputes an **industry attractiveness** gauge and a ranked, plain-English
  reading of the profile. Preset industries (airlines, pharma, SaaS, grocery) load example profiles.
- **🎯 Analyst challenge** — four industry vignettes (US carbonated soft drinks — the Coca-Cola
  case; Chilean domestic airlines — the Sky/JetSMART backdrop; luxury handbags; food-delivery
  platforms). The player sets all five sliders to their own read, then is scored **per force**
  against an expert profile with reasoning, plus a case takeaway.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** five force strengths (0–100); in challenge mode, one submission per case.
- **Output:** `attractiveness = 100 − mean(forces)`, shown 0–100 with a traffic-light gauge plus a
  verdict and per-force commentary (strongest forces surfaced first).
- **Challenge scoring:** per force, within ±12 of the expert value = 2 pts, ±25 = 1 pt (max 10 per
  case, 40 total); the final verdict calls out the classic biases (over-rating rivalry, under-rating
  the quiet forces).

## 🏆 What "good strategy" looks like here
Recognising that attractiveness is structural, not effort-based; identifying the **binding force(s)**
and reasoning about how a firm could weaken them (raise barriers, differentiate to escape rivalry,
reduce buyer/supplier concentration).

## ✅ Status / TODO
- [x] Playable
- [x] Analyst challenge mode: 4 scored cases with per-force expert reasoning
- [x] Preset industries (airlines, pharma, SaaS, grocery) to load example profiles
- [ ] Add weighting so the user can mark forces as more/less decisive for their industry
