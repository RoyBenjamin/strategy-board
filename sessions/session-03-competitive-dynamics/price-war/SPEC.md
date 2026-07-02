# ⚔️ Price War — Spec

**Session:** 3 · Competitive dynamics
**Game style:** Decision simulation

## 🎓 Learning goal
Feel the tension between **competing and cooperating** in an oligopoly: undercutting wins share but
triggers retaliation, and a race to the bottom destroys value for everyone. Experience why rival
**reaction functions** — not just your own move — determine the outcome.

## 📚 Strategy framework / theory
Competitive dynamics & oligopoly pricing: Bertrand competition, tacit collusion, the prisoner's
dilemma, and repeated-game strategies (tit-for-tat, grim trigger). Move → countermove → response.

## 🕹️ Mechanics
Each round the player sets a price; a selectable AI rival sets its price via a hidden strategy
(Tit-for-tat, Cutthroat, Gentleman, Grim trigger). Cumulative profit for both firms is charted so
patterns of cooperation/defection become visible over many rounds.

**🎲 Mystery rival mode:** the rival's reaction rule is drawn at random and hidden. The player
designs probing price moves (cooperate high, undercut once, forgive) and, after four rounds, names
the strategy. Feedback ties the identification skill to the session's **AMC framework** (predicting
competitor responses). After the reveal, play continues against the now-known rival.

## 📥 Inputs & 📤 outputs / scoring
- **Inputs:** your price each round (£5–£20); chosen rival strategy.
- **Model:** logit market-share on price (cheaper wins share), total market shrinks with average
  price; `profit = (price − cost) × quantity`, cost = £5.
- **Output:** per-round and cumulative profit for both firms, plus a running "who's ahead" readout.

## 🏆 What "good strategy" looks like here
Reading the rival's reaction function before acting; sustaining tacit cooperation with a forgiving
rival; not starting a war you can't win against Cutthroat/Grim; recognising that the "exploit the
Gentleman" temptation is exactly the prisoner's-dilemma trap.

## ✅ Status / TODO
- [x] Playable with four rival strategies
- [x] 🎲 Mystery rival mode — identify the hidden reaction rule from behaviour (AMC tie-in)
- [ ] Optional capacity/quantity competition (Cournot) variant
