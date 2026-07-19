/* 📱 Platform Wars — Session 9, digital strategy.

   Turn-based two-sided platform simulation, 8 quarters. Each quarter the player
   splits a 10-point budget across:
     🍽️ supply (recruit restaurants) · 📣 demand (diner promos) · 🛡️ product moat
   and sets the take rate (the value-CAPTURE dial, 10–30%).

   The model encodes the session's core ideas:
   - Cross-side network effects: diner growth is throttled if selection (restaurants
     per diner) is thin; restaurant joins scale with diner traffic.
   - Increasing returns: order frequency rises with selection, so GMV compounds.
   - Capture vs creation: a high take rate taxes the growth loop (restaurant
     defection, rival switching); a low one grows a network someone else monetises.
   - Tipping: past ~62% share the market tips winner-take-most; far below, the
     endgame is consolidation (the Just Eat / Takeaway.com story).                 */

import { $, el, slider, cssVar, feedbackBlock, stamp } from "../../../assets/js/ui.js";
import { clamp, LineChart } from "../../../assets/js/sim.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { recordResult } from "../../../assets/js/progress.js";
import { initChallenge, mountShare } from "../../../assets/js/share.js";
import { mountByline } from "../../../assets/js/byline.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

mountHowTo({
  type: "simulation",
  goal: "Tip a two-sided market your way — and switch from subsidising to monetising at the right moment.",
  steps: [
    "Each quarter, split <strong>10 budget points</strong> across restaurants (supply), diner promos (demand) and product moat.",
    "Set the <strong>take rate</strong>: your slice of every order. High = revenue now; low = growth now.",
    "Watch the loop: thin restaurant selection throttles diner growth; diner traffic attracts restaurants.",
    "Survive Foodio's war chest and events; after 8 quarters the market — tipped or not — is judged.",
  ],
  playingWell: "You fund whichever side is the binding constraint, keep the take rate low while the flywheel spins up, and only turn the capture dial once the network is defensible.",
  idea: "<strong>Network effects &amp; value capture</strong> — platform value lives in the network's density, growth compounds (increasing returns, winner-take-most), and capturing value too early taxes the very loop that creates it.",
});

initChallenge();
mountByline();

/* ---------- state ---------- */

const state = {
  q: 0,
  D: 30,          // your diners (thousands)
  R: 300,         // your restaurants
  moat: 0,        // 0..8 product stickiness
  rivD: 26,       // Foodio diners (thousands)
  rivGrowth: 0.05,
  profit: 0,      // cumulative £m
  tipped: false,
  log: [],
};
const QUARTERS = 8;

const EVENTS = {
  2: { text: "💰 <strong>Q2 — Foodio raises a $200m war chest.</strong> Its growth spend steps up from here. Density and stickiness are your defence.", fx: (s) => { s.rivGrowth += 0.03; } },
  4: { text: "🔥 <strong>Q4 — Discount war.</strong> Foodio blankets the city in half-price vouchers this quarter. Diners with no reason to stay… won't.", war: true },
  5: { text: "📢 <strong>Q5 — Restaurant fee revolt.</strong> The restaurant association goes to the press about platform commissions. Your current take rate is about to matter a lot.", revolt: true },
  7: { text: "🍔 <strong>Q7 — The chains go direct.</strong> Big restaurant brands launch their own ordering apps. Only a sticky product keeps their customers ordering through you.", direct: true },
};

/* ---------- UI ---------- */

const chart = new LineChart($("#chart"), {
  series: [
    { name: "DishDash (you)", color: cssVar("--simulation") || "#c8431f" },
    { name: "Foodio", color: cssVar("--quiz") || "#2d4bc4" },
  ],
});

const allocEl = $("#alloc");
const getSupply = slider(allocEl, { label: "🍽️ Restaurant recruitment (supply side)", min: 0, max: 10, value: 3, onInput: syncBudget });
const getDemand = slider(allocEl, { label: "📣 Diner promotions (demand side)", min: 0, max: 10, value: 4, onInput: syncBudget });
const getMoat = slider(allocEl, { label: "🛡️ Product & loyalty (moat)", min: 0, max: 10, value: 3, onInput: syncBudget });
const getTake = slider(allocEl, { label: "💰 Take rate (your % of each order)", min: 10, max: 30, value: 12, suffix: "%" });

function budgetUsed() { return getSupply() + getDemand() + getMoat(); }
function syncBudget() {
  const used = budgetUsed();
  const line = $("#budgetLine");
  line.innerHTML = used > 10
    ? `Budget: <strong>${used}</strong>/10 points — over budget, dial something back.`
    : `Budget: <strong>${used}</strong>/10 points${used < 10 ? " (unspent points are wasted — this war has no savings account)" : ""}.`;
  $("#playBtn").disabled = used > 10 || state.q >= QUARTERS;
}

function fmtStats() {
  const share = state.D / (state.D + state.rivD);
  $("#stDiners").textContent = state.D.toFixed(0) + "k";
  $("#stRest").textContent = String(Math.round(state.R));
  $("#stShare").textContent = Math.round(share * 100) + "%";
  const p = $("#stProfit");
  p.textContent = "£" + state.profit.toFixed(1) + "m";
  p.style.color = state.profit >= 0 ? cssVar("--good") : cssVar("--bad");
}

function showEvent() {
  const ev = EVENTS[state.q + 1];
  $("#eventBox").innerHTML = ev ? ev.text :
    `🗓️ <strong>Q${state.q + 1}.</strong> ${state.q === 0
      ? "Launch quarter. Both sides of your network are thin — where does the first pound go?"
      : "No shocks this quarter — just the flywheel, spinning one way or the other."}`;
  $("#progress").textContent = `Quarter ${state.q + 1} of ${QUARTERS}`;
}

/* ---------- simulation ---------- */

function runQuarter() {
  const s = state;
  const ev = EVENTS[s.q + 1] || {};
  if (ev.fx && !ev.done) { ev.fx(s); ev.done = true; }

  const sup = getSupply(), dem = getDemand(), moat = getMoat(), take = getTake();
  s.moat = clamp(s.moat + moat * 0.6 - 0.3, 0, 8);

  const notes = [];

  /* -- diners -- */
  const selection = s.R / (s.D * 9);                 // ~9 restaurants per k diners = healthy
  const selectionFactor = clamp(selection, 0.35, 1.25);
  if (selection < 0.75) notes.push(`⚠️ <strong>Supply is the binding constraint:</strong> only ${Math.round(s.R)} restaurants for ${s.D.toFixed(0)}k diners — people open the app, see thin selection, and churn. Diner growth was throttled to ${Math.round(selectionFactor * 100)}% strength.`);
  const growD = 0.10 * s.D * (0.4 + dem * 0.28) * selectionFactor;
  let churn = 0.05 - s.moat * 0.006 + Math.max(0, take - 20) * 0.005;
  if (selection < 0.6) {
    churn += 0.04;
    notes.push("📉 <strong>Selection collapse:</strong> so few restaurants per diner that people are deleting the app — thin supply now drives churn, not just slow growth.");
  }
  if (ev.war) {
    if (s.moat >= 4) notes.push("🔥 Foodio's voucher blitz hit — but your loyalty programme and product stickiness held most diners. The moat paid for itself.");
    else { churn += 0.07; notes.push("🔥 Foodio's voucher blitz hit hard: with little product stickiness, deal-chasing diners defected in droves."); }
  }
  if (ev.direct) {
    if (s.moat >= 5) notes.push("🍔 The chains' own apps launched — but your one-tap reorder, ratings and loyalty points kept their customers ordering through you.");
    else { churn += 0.05; notes.push("🍔 The chains' own apps peeled away their regulars — a platform with no moat is just a website with extra steps."); }
  }
  const lostD = s.D * Math.max(0.01, churn);
  s.D = clamp(s.D + growD - lostD, 4, 400);

  /* -- restaurants -- */
  const traffic = s.D / (s.D + 45);
  let joins = (2.0 * sup + 1.2) * 11 * traffic;
  let defectRate = 0.02 + Math.max(0, take - 18) * 0.007 - s.moat * 0.002;
  if (ev.revolt) {
    if (take >= 20) { defectRate *= 2.2; notes.push(`📢 The fee revolt found a villain: at a ${take}% take rate, headlines wrote themselves and restaurants defected to Foodio's cheaper terms.`); }
    else { joins *= 1.25; notes.push(`📢 The fee revolt named you the fair platform — at ${take}% your terms became the safe harbour, and signings jumped.`); }
  } else if (take >= 24) {
    notes.push(`💸 A ${take}% take rate is quietly taxing your own flywheel: marginal restaurants are drifting to the cheaper rival.`);
  }
  s.R = clamp(s.R + joins - s.R * defectRate, 60, 4000);

  /* -- rival -- */
  const neglect = (dem <= 2 ? 0.03 : 0) + (sup <= 1 ? 0.02 : 0);
  s.rivD = clamp(s.rivD * (1 + s.rivGrowth + neglect) + (ev.war ? lostD * 0.5 : 0), 4, 400);
  if (s.tipped) s.rivD *= 0.82;

  /* -- money: increasing returns via selection-driven frequency -- */
  const freq = 1 + s.R / 1500;                       // orders/diner rises with selection
  const gmv = s.D * 0.24 * freq;                     // £m per quarter
  const revenue = gmv * take / 100;
  const costs = (sup + dem + moat) * 0.16 + 0.5;
  const pq = revenue - costs;
  s.profit += pq;

  /* -- tipping check -- */
  const finalShare = s.D / (s.D + s.rivD);
  if (!s.tipped && s.q >= 4 && finalShare >= 0.60) {
    s.tipped = true;
    notes.push("🏆 <strong>The market is tipping.</strong> Past this share, network effects work for you and against Foodio: every new diner now recruits the next one. Increasing returns, made visible.");
  }

  chart.push([s.D, s.rivD]);
  fmtStats();

  const tone = pq >= 0 && finalShare >= 0.5 ? "good" : finalShare < 0.35 ? "bad" : "flat";
  $("#feedback").innerHTML = "";
  $("#feedback").appendChild(feedbackBlock({
    tone,
    verdict:
      `<strong>Q${s.q + 1}:</strong> diners <strong>${s.D.toFixed(0)}k</strong> ` +
      `(+${growD.toFixed(1)}k / −${lostD.toFixed(1)}k) · restaurants <strong>${Math.round(s.R)}</strong> · ` +
      `<strong>${pq >= 0 ? "+" : ""}£${pq.toFixed(1)}m</strong> this quarter.`,
    why:
      `GMV £${gmv.toFixed(1)}m × ${take}% take = revenue £${revenue.toFixed(1)}m − costs £${costs.toFixed(1)}m.` +
      (notes.length ? "<br>" + notes.join("<br>") : ""),
  }));

  s.q++;
  if (s.q >= QUARTERS) return finish(finalShare);
  showEvent();
  syncBudget();
}

/* ---------- endgame ---------- */

function finish(finalShare) {
  $("#playBtn").disabled = true;
  $("#eventBox").innerHTML = "<strong>Final verdict</strong>";
  $("#progress").textContent = "Game over · 8 quarters played";

  let title, body, cls;
  if (finalShare >= 0.60 && state.profit >= 0) {
    title = "👑 Platform king.";
    body = `You tipped the market (share ${Math.round(finalShare * 100)}%) AND finished £${state.profit.toFixed(1)}m up — you subsidised while the flywheel needed it and turned the capture dial once the network could bear it. That sequencing is the whole art of platform strategy.`;
    cls = "good";
  } else if (finalShare >= 0.60) {
    title = "👑 Winner-take-most — bill to follow.";
    body = `Share ${Math.round(finalShare * 100)}%: the market is yours, at a cumulative cost of £${Math.abs(state.profit).toFixed(1)}m. Now comes the real test — monetising a tipped market without inviting regulation, revolt, or the next disruptor. Ask Just Eat's later shareholders how delicate that is.`;
    cls = "good";
  } else if (finalShare < 0.40) {
    title = "💀 Squeezed out.";
    body = `Foodio out-networked you (your share: ${Math.round(finalShare * 100)}%). In an increasing-returns market, second place isn't half the prize — it's a countdown. The usual cause: starving one side of the network or taxing it before it was locked in.`;
    cls = "bad";
  } else if (state.profit > 3) {
    title = "🤝 Profitable — and about to get a phone call.";
    body = `You built a sound business (£${state.profit.toFixed(1)}m, share ${Math.round(finalShare * 100)}%) but nobody tipped the market. In platform economics this ends one way: consolidation. Just Eat and Takeaway.com reached the same conclusion in 2020 — better to merge than to keep funding a war nobody wins. Your profitability is your negotiating leverage.`;
    cls = "flat";
  } else {
    title = "📉 Created value, captured none.";
    body = `Share ${Math.round(finalShare * 100)}%, cumulative profit £${state.profit.toFixed(1)}m. Diners and restaurants got a great deal; your investors funded it. Value creation without value capture is a charity with a pitch deck — next run, find the moment the network could bear a higher take.`;
    cls = "bad";
  }

  $("#feedback").innerHTML = "";
  $("#feedback").appendChild(el("div", { class: "feedback " + cls, html: `<strong>${title}</strong> ${body}` }));
  const label = finalShare >= 0.60 && state.profit >= 0 ? "Platform king"
    : finalShare >= 0.60 ? "Winner-take-most" : finalShare < 0.40 ? "Squeezed out"
    : state.profit > 3 ? "Profitable consolidator" : "Created value, captured none";
  stamp($("#feedback").lastChild);
  const result = { score: Math.round(state.profit * 10) / 10, label, display: `£${state.profit.toFixed(1)}m · ${Math.round(finalShare * 100)}% share` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "📱", title: "Platform Wars", ...result });
  $("#acts").innerHTML = "";
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => location.reload() }, ["↻ Play again"]));
}

/* ---------- boot ---------- */

$("#playBtn").addEventListener("click", runQuarter);
chart.push([state.D, state.rivD]);
fmtStats();
showEvent();
syncBudget();
