/* ⚔️ Winner's Curse — Session 7, M&A and alliances.

   Common-value auction. Each round a target has hidden true value V ~ U(40,160).
   You see a noisy estimate (signal = V + noise), the synergy type, and the number
   of rival bidders n. You bid a % of your estimate; n rival bots bid their own
   noisy, lightly-shaded estimates. Highest bid wins and pays it (first-price).
   Conditional on winning you usually over-estimated ⇒ acquirerValue = V − price is
   often negative: the winner's curse. As n and noise rise, discipline = shade more,
   walk from hot auctions, and ally when value is uncertain.                          */

import { $, el, slider, fmt, cssVar, feedbackBlock, stamp } from "../../../assets/js/ui.js";
import { clamp, LineChart } from "../../../assets/js/sim.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { recordResult } from "../../../assets/js/progress.js";
import { initChallenge, mountShare } from "../../../assets/js/share.js";
import { mountByline } from "../../../assets/js/byline.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

mountHowTo({
  type: "simulation",
  goal: "End the auction season with positive acquirer value — mostly by not winning.",
  steps: [
    "Read your noisy <strong>estimate</strong>, the synergy type, and how many <strong>rival bidders</strong> you face.",
    "Set your bid as a <strong>% of your estimate</strong> — shade below 100%, and shade harder as rivals multiply.",
    "Choose <strong>Acquire</strong>, <strong>Ally</strong> (on flagged rounds) or <strong>Walk</strong>.",
    "Watch the chart: your real payoff is <strong>V − price</strong>, revealed after each round.",
  ],
  playingWell: "Your win-rate is low but the deals you do win make money — and you ally when value is most uncertain.",
  idea: "The <strong>winner's curse</strong> in common-value auctions — the winning bidder is usually the one who most over-estimated the target, so winning and overpaying are often the same event.",
});

initChallenge();
mountByline();

const SYNERGIES = [
  "Cost synergies", "Revenue synergies", "Scale economies",
  "Vertical control", "Talent & IP", "Market entry",
];

// Escalating fields: more rivals + noisier estimates over the game.
const ROUNDS = [
  { n: 1, sigma: 10, ally: false, clash: false },
  { n: 2, sigma: 14, ally: false, clash: false },
  { n: 2, sigma: 16, ally: true,  clash: false },
  { n: 3, sigma: 18, ally: false, clash: true  },
  { n: 4, sigma: 22, ally: true,  clash: false },
  { n: 4, sigma: 24, ally: false, clash: true  },
  { n: 5, sigma: 28, ally: true,  clash: true  },
];
const ALPHA = 0.4;          // alliance keeps this share of the upside, no curse risk

let idx = 0;
let total = 0;
let wins = 0, bids = 0, overpaySum = 0, cursedCount = 0, walkedHot = 0;
let round = null;           // current round's drawn numbers
let phase = "bid";          // bid | reveal

const chart = new LineChart($("#chart"), {
  series: [{ name: "Acquirer value", color: cssVar("--simulation") || "#c8431f" }],
});

const getPct = slider($("#bidSlider"), {
  label: "💷 Your bid (% of your estimate)", min: 50, max: 120, value: 85, step: 1, suffix: "%",
  onInput: () => { if (phase === "bid") renderBidLine(); },
});

/* ---- maths ---- */
function gauss(sd) {                       // Box–Muller normal(0, sd)
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const money = (x) => fmt(Math.round(x), { money: true }) + "m";

function drawRound() {
  const cfg = ROUNDS[idx];
  const V = 40 + Math.random() * 120;                 // hidden true value
  const signal = clamp(V + gauss(cfg.sigma), 10, 220); // your noisy estimate
  const rivals = [];
  for (let i = 0; i < cfg.n; i++) {
    const s = V + gauss(cfg.sigma);
    rivals.push(s * (0.90 + Math.random() * 0.12));   // rivals shade ~0.90–1.02
  }
  const drag = cfg.clash ? 8 + Math.random() * 16 : 0; // integration drag on culture-clash deals
  round = { ...cfg, V, signal, rivals, drag, synergy: SYNERGIES[idx % SYNERGIES.length] };
}

/* ---- render ---- */
function renderDeal() {
  const d = $("#deal");
  d.innerHTML = "";
  const tags = [];
  if (round.ally) tags.push(el("span", { class: "ribbon" }, ["Alliance possible"]));
  if (round.clash) tags.push(el("span", { class: "ribbon" }, ["Culture-clash risk"]));

  d.appendChild(el("div", { class: "deal__row" }, [
    el("div", {}, [el("span", { class: "stat-k" }, ["Your estimate"]), el("span", { class: "stat-v" }, [money(round.signal)])]),
    el("div", {}, [el("span", { class: "stat-k" }, ["Synergy"]), el("span", { class: "stat-v", style: "font-size:18px" }, [round.synergy])]),
    el("div", {}, [el("span", { class: "stat-k" }, ["Rival bidders"]), el("span", { class: "stat-v" }, [String(round.n)])]),
  ]));
  if (tags.length) d.appendChild(el("div", { style: "margin-top:12px;display:flex;gap:8px" }, tags));
}

function renderBidLine() {
  const bid = round.signal * getPct() / 100;
  $("#reveal").className = "reveal flat";
  $("#reveal").innerHTML =
    `Your bid would be <strong>${money(bid)}</strong> ` +
    `(${getPct()}% of your ${money(round.signal)} estimate). ` +
    `With <strong>${round.n}</strong> rival${round.n > 1 ? "s" : ""}, disciplined bidders shade ` +
    `<strong>below</strong> their estimate — and more as rivals multiply.`;
}

function renderActs() {
  const a = $("#acts");
  a.innerHTML = "";
  if (phase === "bid") {
    a.appendChild(el("button", { class: "btn primary", onclick: () => resolve("acquire") }, ["Acquire — place bid"]));
    if (round.ally) a.appendChild(el("button", { class: "btn", onclick: () => resolve("ally") }, ["🤝 Ally instead"]));
    a.appendChild(el("button", { class: "btn ghost", onclick: () => resolve("walk") }, ["Walk away"]));
  } else {
    const last = idx >= ROUNDS.length - 1;
    a.appendChild(el("button", { class: "btn primary", onclick: next }, [last ? "See final verdict ▶" : "Next target ▶"]));
  }
}

function setProgress() {
  $("#progress").textContent =
    `Round ${idx + 1} of ${ROUNDS.length} · field: ${round.n} rival(s), estimate noise ±${round.sigma}.`;
}

/* ---- resolve a choice ---- */
/** Heuristic disciplined-bid benchmark: shade below 100% of the estimate,
    harder as rivals multiply and estimates get noisier. */
function benchmarkPct(n, sigma) {
  return clamp(Math.round(97 - 4 * n - sigma / 4), 60, 92);
}

function resolve(choice) {
  const { V, signal, rivals, drag } = round;
  const rivalMax = rivals.length ? Math.max(...rivals) : -Infinity;
  let payoff = 0, cls = "flat", html = "";
  const bench = benchmarkPct(round.n, round.sigma);
  const benchLine = ` <span class="note">📐 Benchmark: with ${round.n} rival${round.n > 1 ? "s" : ""} and ±${round.sigma} noise, ` +
    `a disciplined bidder shades to ~${bench}% of the estimate — you ${choice === "acquire" ? `bid ${getPct()}%` : `were at ${getPct()}%`}.</span>`;

  if (choice === "walk") {
    const wouldWin = signal * getPct() / 100 >= rivalMax;
    if (round.n >= 4) walkedHot++;
    html = `<strong>Walked.</strong> Payoff <strong>£0m</strong>. True value was ${money(V)} — ` +
           (rivalMax > V ? `a rival overbid to ${money(rivalMax)} and caught the curse. Good discipline.`
                         : `the winning bid was ${money(Math.max(rivalMax, 0))}. Sometimes walking leaves value on the table — but never destroys it.`);
    cls = "flat";
  } else if (choice === "ally") {
    const base = 0.78 * signal;                       // your committed base in the alliance
    payoff = ALPHA * Math.max(0, V - base);
    total += payoff;
    html = `<strong>🤝 Allied.</strong> You share the upside, skip the overpayment and integration risk. ` +
           `True value ${money(V)} → alliance payoff <strong>${money(payoff)}</strong>. ` +
           `On uncertain or relationship-specific targets, allying beats betting the firm on a price you can't justify.`;
    cls = payoff > 0 ? "good" : "flat";
  } else {                                            // acquire
    bids++;
    const myBid = signal * getPct() / 100;
    if (myBid >= rivalMax) {                           // you win, first-price
      wins++;
      const price = myBid;
      payoff = V - price - drag;
      total += payoff;
      const overpay = price - V;
      overpaySum += overpay;
      if (payoff < 0) {
        cursedCount++;
        cls = "bad";
        html = `<span class="cursed">CURSED</span> You won at <strong>${money(price)}</strong>, ` +
               `but true value was only ${money(V)}` +
               (drag > 0 ? ` and culture-clash integration drag cost another ${money(drag)}` : "") +
               `. Acquirer value <strong>${money(payoff)}</strong>. Winning meant you over-estimated the most.`;
      } else {
        cls = "good";
        html = `<strong>Won — and disciplined.</strong> Paid ${money(price)} for a ${money(V)} target` +
               (drag > 0 ? ` (−${money(drag)} integration drag)` : "") +
               `. Acquirer value <strong>+${money(payoff)}</strong>. You shaded enough to leave room.`;
      }
    } else {                                           // a rival outbid you
      cls = "flat";
      html = `A rival won at <strong>${money(rivalMax)}</strong>; you bid ${money(myBid)} and walked with £0m. ` +
             (rivalMax > V ? `True value ${money(V)} — they caught the curse, not you.` :
                             `True value ${money(V)} — they got a fair deal this time.`);
    }
  }

  phase = "reveal";
  total = Math.round(total * 10) / 10;
  chart.push([total]);
  $("#reveal").className = "reveal " + cls;
  $("#reveal").innerHTML = html + (choice === "ally" ? "" : "<br>" + benchLine);
  updateStats();
  renderActs();
}

function updateStats() {
  $("#totalVal").textContent = Math.round(total);
  $("#totalVal").style.color = total > 0 ? cssVar("--good") : total < 0 ? cssVar("--bad") : cssVar("--ink");
  $("#winRate").textContent = bids ? Math.round((wins / bids) * 100) + "%" : "—";
  $("#avgOver").textContent = wins ? money(overpaySum / wins) : "—";
}

function next() {
  if (idx >= ROUNDS.length - 1) return finish();
  idx++;
  phase = "bid";
  drawRound();
  renderDeal();
  renderActs();
  renderBidLine();
  setProgress();
}

function finish() {
  $("#deal").innerHTML = "";
  $("#acts").innerHTML = "";
  let verdict, cls;
  if (total >= 25 && cursedCount <= 1) {
    verdict = `🏆 <strong>Disciplined acquirer.</strong> Final acquirer value <strong>${money(total)}</strong>. ` +
              `You shaded your bids, walked from the hot auctions${walkedHot ? ` (${walkedHot} of them)` : ""}, ` +
              `and allied when value was uncertain — exactly where acquirer value comes from.`;
    cls = "good";
  } else if (total < 0 || cursedCount >= 3) {
    verdict = `💀 <strong>Serial overpayer.</strong> Final acquirer value <strong>${money(total)}</strong> with ` +
              `${cursedCount} cursed deal${cursedCount === 1 ? "" : "s"}. Winning the auction kept meaning overpaying — ` +
              `the winner's curse. Shade further below your estimate and walk from crowded fights.`;
    cls = "bad";
  } else {
    verdict = `➖ <strong>Mixed record.</strong> Final acquirer value <strong>${money(total)}</strong>. ` +
              `Some discipline, some overpayment (${cursedCount} cursed). The edge is shading harder as rivals ` +
              `multiply, and allying on the uncertain targets.`;
    cls = total >= 0 ? "good" : "bad";
  }
  $("#reveal").className = "reveal " + cls;
  $("#reveal").innerHTML = verdict;
  stamp($("#reveal"));
  const label = total >= 25 && cursedCount <= 1 ? "Disciplined acquirer"
    : total < 0 || cursedCount >= 3 ? "Serial overpayer" : "Mixed record";
  const result = { score: Math.round(total), label, display: `£${Math.round(total)}m` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#acts"), { emoji: "💸", title: "Winner's Curse", ...result });
  $("#progress").textContent = `Game over · ${ROUNDS.length} targets · win rate ${bids ? Math.round((wins / bids) * 100) : 0}%.`;
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: restart }, ["↻ Play again"]));
}

function restart() {
  idx = 0; total = 0; wins = 0; bids = 0; overpaySum = 0; cursedCount = 0; walkedHot = 0;
  phase = "bid";
  chart.reset();
  updateStats();
  drawRound();
  renderDeal();
  renderActs();
  renderBidLine();
  setProgress();
}

restart();
