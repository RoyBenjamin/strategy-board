/* ⚖️ Stuck in the Middle? — Session 5, cost advantage & differentiation.

   Turn-based value-stick game. You run Sky Airline for 8 quarters between
   full-service LATAM (above) and ultra-low-cost JetSMART (below, enters Q3).
   One strategic move per quarter; every move shifts your WTP (what customers
   will pay) and your unit cost. The wedge WTP − cost is the value you create;
   market share follows relative wedge size; profit = your half of the wedge.

   The teaching mechanic is COHERENCE: repeated moves in one lane compound
   (experience curve / reputation), while alternating lanes triggers a
   "whiplash" penalty — chasing both engines at once thins the wedge and
   leaves you stuck in the middle.                                            */

import { $, el, cssVar, feedbackBlock, stamp } from "../../../assets/js/ui.js";
import { clamp, LineChart } from "../../../assets/js/sim.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { recordResult } from "../../../assets/js/progress.js";
import { initChallenge, mountShare } from "../../../assets/js/share.js";
import { mountByline } from "../../../assets/js/byline.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

mountHowTo({
  type: "simulation",
  goal: "End two years with the widest WTP−cost wedge in Chilean skies — by committing to one engine.",
  steps: [
    "Each quarter, read the <strong>event</strong>, then pick <strong>one move</strong>. Every move shifts your WTP and cost.",
    "Watch the <strong>value sticks</strong>: your wedge (WTP − cost) is the value you create; you keep half as margin.",
    "Moves in one consistent <strong>lane</strong> (cost or differentiation) compound; alternating lanes triggers a whiplash penalty.",
    "After 8 quarters you get a verdict: cost leader, differentiator — or stuck in the middle.",
  ],
  playingWell: "You chose a lane early, took the moves that deepen it (even when the other lane looked tempting), and your wedge grew while rivals' stalled.",
  idea: "The <strong>value stick &amp; generic strategies</strong> — advantage is a wide gap between WTP and cost, and the two ways of widening it pull against each other; straddling is how incumbents get squeezed.",
});

initChallenge();
mountByline();

/* ---------- model ---------- */

const MARGIN_SHARE = 0.5;   // you keep half the wedge; customers get the rest
const SHARE_TEMP = 12;      // softmax temperature on wedge size
const SCALE = 0.005;        // profit $m = share × market × wedge × SCALE

const state = {
  round: 0,
  you:   { name: "Sky (you)", w: 92,  c: 74 },
  latam: { name: "LATAM",     w: 112, c: 96 },
  jet:   { name: "JetSMART",  w: 68,  c: 54, active: false },
  market: 100,
  lanes: [],       // chosen lanes, 'cost' | 'diff' | 'both'
  whiplash: 0,     // times you paid the incoherence penalty
  profit: { you: 0, latam: 0, jet: 0 },
  over: false,
};

const gap = (f) => f.w - f.c;
const price = (f) => f.c + MARGIN_SHARE * gap(f);

function firms() {
  return state.jet.active ? [state.you, state.latam, state.jet] : [state.you, state.latam];
}

function shares(bonusYou = 0) {
  const fs = firms();
  const es = fs.map((f) => Math.exp(Math.max(0, gap(f)) / SHARE_TEMP));
  const tot = es.reduce((a, b) => a + b, 0);
  const out = new Map(fs.map((f, i) => [f, es[i] / tot]));
  if (bonusYou) {
    const b = Math.min(bonusYou, 1 - out.get(state.you));
    out.set(state.you, out.get(state.you) + b);
    out.set(state.latam, Math.max(0.05, out.get(state.latam) - b * 0.5));
    if (state.jet.active) out.set(state.jet, Math.max(0.05, out.get(state.jet) - b * 0.5));
  }
  return out;
}

/* ---------- rounds: event + four moves each ----------
   w/c are deltas to your WTP / cost. lane drives coherence.
   special: "pricewar"  → this quarter you keep only 20% of the wedge but grab share;
            "surcharge" → this quarter you keep 65% of the wedge (pass-through), WTP hit lingers. */

const ROUNDS = [
  {
    event: "📋 <strong>Q1 — Board meeting.</strong> LATAM owns the premium end. Analysts ask: what is Sky <em>for</em>? Pick the first move of your strategy.",
    moves: [
      { t: "Unbundle fares", d: "Strip bags, meals, seat choice into paid extras.", w: -2, c: -5, lane: "cost",
        why: "Classic low-cost play: cost falls much faster than WTP. The wedge widens even though the product looks barer." },
      { t: "Launch a loyalty programme", d: "Points, tiers, perks for frequent flyers.", w: +4, c: +1, lane: "diff",
        why: "A differentiation move: WTP rises faster than cost. Loyal flyers pay more and switch less." },
      { t: "On-time performance drive", d: "Invest in turnaround ops; advertise the stat.", w: +3, c: +1, lane: "diff",
        why: "Reliability lifts WTP for business travellers at modest cost — differentiation through operations." },
      { t: "Hold position", d: "Wait and see what rivals do.", w: 0, c: 0, lane: "hold",
        why: "No harm done — but rivals moved and you didn't. Wedges are relative." },
    ],
  },
  {
    event: "📰 <strong>Q2 — Rumour confirmed.</strong> JetSMART announces it will enter Chile next quarter with $19 launch fares and a cost base below anyone's.",
    moves: [
      { t: "Move to a single fleet type", d: "One aircraft family: cheaper maintenance, crews, spares.", w: -1, c: -6, lane: "cost",
        why: "The deepest structural cost move an airline can make — exactly how Ryanair and JetSMART built their cost floor." },
      { t: "Add a business-class cabin", d: "Go up-market before the low end gets crowded.", w: +6, c: +4, lane: "diff",
        why: "A bold differentiation commitment: big WTP gain, but it drags your cost base up — you're betting against the low end." },
      { t: "Cut marketing to pad this quarter", d: "Hit the quarterly number before the storm.", w: -3, c: -2, lane: "cost",
        why: "Short-termism dressed as cost control: WTP falls faster than cost, so the wedge <em>shrinks</em>. Not all cost cuts are cost leadership." },
      { t: "Hold position", d: "The entrant may fail on its own.", w: 0, c: 0, lane: "hold",
        why: "Hope is not a strategy — JetSMART's cost floor is real and it arrives next quarter." },
    ],
  },
  {
    event: "🛬 <strong>Q3 — JetSMART lands.</strong> Launch fares at half your prices; the market grows as first-time flyers appear. The low end is now a war zone.",
    apply: (s) => { s.jet.active = true; s.market += 10; },
    moves: [
      { t: "Densify seating", d: "More seats per aircraft; cost per seat plunges.", w: -3, c: -5, lane: "cost",
        why: "Cost per seat falls faster than comfort-driven WTP — the committed low-cost answer to a ULCC attack." },
      { t: "Match JetSMART's fares", d: "Defend share with price, not cost.", w: 0, c: 0, lane: "both", special: "pricewar",
        why: "Price moved but the wedge didn't. You bought share this quarter by giving your margin to customers — price divides value, it doesn't create it. Without JetSMART's cost base, you can't win this war." },
      { t: "Premium brand campaign", d: "'Fly better than a bus.' Aim above the fray.", w: +4, c: +2, lane: "diff",
        why: "Concede the bottom, lift WTP in the middle and top. Works only if you keep reinforcing it." },
      { t: "Hold position", d: "Let LATAM and JetSMART fight it out.", w: 0, c: 0, lane: "hold",
        why: "You avoided the fare war — but your wedge stood still while JetSMART's cost floor kept falling." },
    ],
  },
  {
    event: "💼 <strong>Q4 — Corporate rebound.</strong> Mining and finance travel is back; corporates are tendering airline contracts worth a fortune in steady demand.",
    moves: [
      { t: "Corporate & SME programme", d: "Account managers, flexible fares, invoicing.", w: +5, c: +2, lane: "diff",
        why: "Corporates pay for flexibility and reliability — a WTP jump concentrated in high-value customers." },
      { t: "Direct-only distribution", d: "Kill agency commissions; sell on your site only.", w: -2, c: -4, lane: "cost",
        why: "Distribution is a big cost line; corporates grumble (small WTP hit) but the wedge widens." },
      { t: "Unbundle AND add a lounge", d: "Chase JetSMART's costs and LATAM's flyers at once.", w: +1, c: +2, lane: "both",
        why: "A bit of both does neither: the lounge inflates cost, the unbundling cheapens the brand, and the wedge barely moves. This is what 'stuck in the middle' looks like as a decision." },
      { t: "Hold position", d: "Skip the tender season.", w: 0, c: 0, lane: "hold",
        why: "The corporate contracts went to whoever moved." },
    ],
  },
  {
    event: "⛽ <strong>Q5 — Fuel shock.</strong> Jet fuel spikes: every airline's cost just rose by 4. Thin wedges are suddenly life-threatening.",
    apply: (s) => { s.you.c += 4; s.latam.c += 4; s.jet.c += 4; },
    moves: [
      { t: "Order fuel-efficient aircraft", d: "Capex now, structurally lower burn forever.", w: 0, c: -4, lane: "cost",
        why: "Turning a shock into advantage: you reset your cost floor while rivals just absorb the pain." },
      { t: "Add a fuel surcharge", d: "Pass the spike straight to passengers.", w: -3, c: 0, lane: "both", special: "surcharge",
        why: "You protected this quarter's margin by taking a bigger slice of the wedge — but customers noticed: WTP erodes and nothing structural improved." },
      { t: "Cut service to save fuel", d: "Slower schedules, fewer frequencies, no refunds.", w: -4, c: -3, lane: "cost",
        why: "WTP fell faster than cost — a value-destroying cut. Cost leadership means removing cost customers don't value, not value customers pay for." },
      { t: "Upgrade loyalty tiers", d: "Double points while rivals panic about fuel.", w: +4, c: +2, lane: "diff",
        why: "Counter-cyclical differentiation: while rivals cut, you give customers a reason to pay more." },
    ],
  },
  {
    event: "🥊 <strong>Q6 — LATAM counter-attacks.</strong> LATAM launches 'Economy Plus' squarely at your best customers, bundling perks you can't match on price.",
    moves: [
      { t: "On-time guarantee", d: "Automatic voucher if you land late. Own reliability.", w: +5, c: +2, lane: "diff",
        why: "Picks a differentiation dimension LATAM's complexity can't match — a credible, costly-to-copy promise." },
      { t: "Ancillary revenue push", d: "Paid seats, bags, boarding — optimise the unbundle.", w: -1, c: -3, lane: "cost",
        why: "More cost (and revenue) discipline per passenger; the low-cost wedge keeps widening." },
      { t: "Targeted fare cuts on LATAM routes", d: "Punish them where it hurts.", w: 0, c: 0, lane: "both", special: "pricewar",
        why: "Same trap as matching JetSMART: you spent your margin to buy one quarter of share, and LATAM's deeper pockets can outlast yours." },
      { t: "Hold position", d: "Your customers are loyal… probably.", w: 0, c: 0, lane: "hold",
        why: "Some were, some weren't. Standing still while a rival targets your best customers is a choice too." },
    ],
  },
  {
    event: "📉 <strong>Q7 — Recession.</strong> Consumer confidence slumps: everyone's WTP falls by 4 and travellers get sharply more price-sensitive.",
    apply: (s) => { s.you.w -= 4; s.latam.w -= 4; s.jet.w -= 4; },
    moves: [
      { t: "Structural cost programme", d: "Renegotiate airports, leases, ground handling.", w: -2, c: -6, lane: "cost",
        why: "Recessions reward cost leaders: when customers trade down, the widest cost wedge wins the switchers." },
      { t: "Flexible-ticket guarantee", d: "Free changes; certainty when budgets are shaky.", w: +3, c: +1, lane: "diff",
        why: "Smart recession differentiation: flexibility is what nervous customers will still pay for." },
      { t: "Open airport lounges", d: "Premium statement while rivals retrench.", w: +4, c: +4, lane: "diff",
        why: "WTP rose — but so did cost, and in a recession the surplus-seeking customer thins out. Right lane, questionable timing: the wedge didn't widen." },
      { t: "Hold position", d: "Batten down and wait it out.", w: 0, c: 0, lane: "hold",
        why: "You conserved cash while price-sensitive flyers drifted to whoever created more value." },
    ],
  },
  {
    event: "🏁 <strong>Q8 — Investor day.</strong> Last quarter of the game. Analysts will label Sky a cost leader, a differentiator — or neither. Finish your story.",
    moves: [
      { t: "Network optimisation", d: "Cut loss-making routes; concentrate density.", w: -1, c: -4, lane: "cost",
        why: "Density is the low-cost airline's compounding engine — the final deepening of a cost story." },
      { t: "Brand & product refresh", d: "New livery, cabins, app — cement the premium story.", w: +4, c: +2, lane: "diff",
        why: "A coherent final chapter for a differentiator: the premium promise is now visible everywhere customers look." },
      { t: "A bit of both", d: "Some route cuts, some brand spend — hedge the story.", w: +1, c: -1, lane: "both",
        why: "Analysts asked what Sky is <em>for</em>, and the answer was 'both, sort of'. Hedged stories earn hedged multiples." },
      { t: "Hold position", d: "Let the numbers speak.", w: 0, c: 0, lane: "hold",
        why: "The numbers spoke — about the position you'd already built (or hadn't)." },
    ],
  },
];

/* ---------- rendering ---------- */

const STICK_MAX = 145;
const chart = new LineChart($("#chart"), {
  series: [
    { name: "Sky (you)", color: cssVar("--simulation") || "#c8431f" },
    { name: "LATAM", color: cssVar("--quiz") || "#2d4bc4" },
    { name: "JetSMART", color: cssVar("--good") || "#0e6b57" },
  ],
});

function renderSticks() {
  const wrap = $("#sticks");
  wrap.innerHTML = "";
  const fs = state.jet.active ? [state.you, state.latam, state.jet] : [state.you, state.latam];
  fs.forEach((f) => {
    const y = (v) => (1 - clamp(v, 0, STICK_MAX) / STICK_MAX) * 240;
    const p = price(f);
    const col = el("div", { class: "stick__col" }, [
      el("div", { class: "stick__seg surplus", style: `top:${y(f.w)}px;height:${Math.max(0, y(p) - y(f.w))}px` }),
      el("div", { class: "stick__seg margin", style: `top:${y(p)}px;height:${Math.max(0, y(f.c) - y(p))}px` }),
      el("div", { class: "stick__seg cost", style: `top:${y(f.c)}px;height:${Math.max(0, 240 - y(f.c))}px` }),
      el("div", { class: "stick__mark", style: `top:${y(f.w)}px` }, [el("span", {}, [`WTP ${Math.round(f.w)}`])]),
      el("div", { class: "stick__mark", style: `top:${y(f.c)}px` }, [el("span", {}, [`cost ${Math.round(f.c)}`])]),
    ]);
    wrap.appendChild(
      el("div", { class: "stick" + (f === state.you ? " stick--you" : "") }, [
        col,
        el("div", { class: "stick__name" }, [f.name]),
        el("div", { class: "stick__gap" }, [`wedge ${Math.round(gap(f))}`]),
      ])
    );
  });
}

function dominantLane() {
  const n = { cost: 0, diff: 0 };
  state.lanes.forEach((l) => { if (l in n) n[l]++; });
  if (n.cost === n.diff) return null;
  return n.cost > n.diff ? "cost" : "diff";
}

function renderRound() {
  const r = ROUNDS[state.round];
  if (r.applied !== true && r.apply) { r.apply(state); r.applied = true; }
  $("#eventBox").innerHTML = r.event;
  $("#progress").textContent = `Quarter ${state.round + 1} of ${ROUNDS.length}`;
  $("#feedback").innerHTML = "";
  $("#acts").innerHTML = "";
  const wrap = $("#moves");
  wrap.innerHTML = "";
  r.moves.forEach((m) => {
    const eff = `WTP ${m.w >= 0 ? "+" + m.w : m.w} · cost ${m.c >= 0 ? "+" + m.c : m.c}`;
    wrap.appendChild(
      el("button", { class: "q-option move", onclick: () => choose(m) }, [
        el("strong", {}, [m.t]),
        el("small", {}, [`${m.d}  (${eff})`]),
      ])
    );
  });
  renderSticks();
}

function choose(move) {
  // 1. your move
  let notes = [];
  let dW = move.w, dC = move.c;
  const dom = dominantLane();
  if (move.lane === "cost" || move.lane === "diff") {
    if (dom && move.lane === dom) {
      if (move.lane === "cost") { dC -= 1; notes.push("🔁 <strong>Coherence bonus:</strong> repeated cost moves compound down the experience curve (extra −1 cost)."); }
      else { dW += 1; notes.push("🔁 <strong>Coherence bonus:</strong> a consistent premium story compounds reputation (extra +1 WTP)."); }
    } else if (dom && move.lane !== dom) {
      dW -= 2; dC += 1; state.whiplash++;
      notes.push("↯ <strong>Whiplash penalty:</strong> switching lanes confuses customers and adds complexity (extra −2 WTP, +1 cost). This is the road to the middle.");
    }
  } else if (move.lane === "both") {
    dW -= 1; dC += 1; state.whiplash++;
    notes.push("↯ <strong>Straddle penalty:</strong> chasing both engines at once adds complexity cost and blurs the brand (extra −1 WTP, +1 cost).");
  }
  state.you.w = clamp(state.you.w + dW, 30, STICK_MAX);
  state.you.c = clamp(state.you.c + dC, 20, STICK_MAX);
  state.lanes.push(move.lane);

  // 2. rivals' scripted drift
  state.latam.w += 2; state.latam.c += 1.5;
  if (state.jet.active) state.jet.c = Math.max(38, state.jet.c - 1.5);

  // 3. quarter economics
  let marginShare = MARGIN_SHARE, shareBonus = 0;
  if (move.special === "pricewar") { marginShare = 0.2; shareBonus = 0.08; }
  if (move.special === "surcharge") marginShare = 0.65;
  const sh = shares(shareBonus);
  const q = {};
  firms().forEach((f) => {
    const key = f === state.you ? "you" : f === state.latam ? "latam" : "jet";
    const ms = key === "you" ? marginShare : MARGIN_SHARE;
    q[key] = sh.get(f) * state.market * Math.max(0, gap(f)) * ms * SCALE * 2;
    state.profit[key] += q[key];
  });
  chart.push([state.profit.you, state.profit.latam, state.jet.active ? state.profit.jet : 0]);

  // 4. feedback
  const rivalNote = state.jet.active
    ? `LATAM drifted premium (+2 WTP, +1.5 cost); JetSMART's scale keeps cutting its costs (−1.5).`
    : `LATAM drifted premium (+2 WTP, +1.5 cost); JetSMART is still preparing its entry.`;
  const tone = q.you >= Math.max(q.latam, state.jet.active ? q.jet : 0) ? "good" : gap(state.you) < 14 ? "bad" : "flat";
  $("#feedback").innerHTML = "";
  $("#feedback").appendChild(feedbackBlock({
    tone,
    verdict:
      `<strong>${move.t}.</strong> 📊 Your share <strong>${Math.round(sh.get(state.you) * 100)}%</strong>, ` +
      `profit <strong>$${q.you.toFixed(1)}m</strong> (LATAM $${q.latam.toFixed(1)}m` +
      (state.jet.active ? `, JetSMART $${q.jet.toFixed(1)}m` : "") + `).`,
    why: move.why + (notes.length ? "<br>" + notes.join("<br>") : "") + "<br>" + rivalNote,
  }));

  $("#moves").innerHTML = "";
  const last = state.round >= ROUNDS.length - 1;
  $("#acts").innerHTML = "";
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => (last ? finish() : nextRound()) },
    [last ? "See the verdict ▶" : "Next quarter ▶"]));
  renderSticks();
}

function nextRound() {
  state.round++;
  renderRound();
}

function finish() {
  state.over = true;
  const g = gap(state.you), dom = dominantLane();
  const costLeader = dom === "cost" && state.you.c <= state.jet.c + 5;
  const differentiator = dom === "diff" && state.you.w >= state.latam.w - 8;
  const stuck = state.whiplash >= 3 || g < 14;

  let title, body, cls;
  if (stuck) {
    title = "🥪 Stuck in the middle.";
    body = `Your wedge ended at <strong>${Math.round(g)}</strong> — too generic to out-price JetSMART ` +
      `(wedge ${Math.round(gap(state.jet))}), too plain to out-class LATAM (wedge ${Math.round(gap(state.latam))}). ` +
      `You paid the whiplash penalty ${state.whiplash} time${state.whiplash === 1 ? "" : "s"}: each lane switch traded away ` +
      `structural advantage for a quarter of comfort. Porter's warning, played out.`;
    cls = "bad";
  } else if (costLeader) {
    title = "🏆 Committed cost leader.";
    body = `You matched JetSMART's game and beat it: final cost <strong>${Math.round(state.you.c)}</strong> vs their ` +
      `${Math.round(state.jet.c)}, wedge <strong>${Math.round(g)}</strong>. Because you kept choosing the same engine, ` +
      `every move compounded — that's the experience curve JetSMART was counting on having to itself.`;
    cls = "good";
  } else if (differentiator) {
    title = "🏆 Clear differentiator.";
    body = `You ceded the bottom and owned the top: final WTP <strong>${Math.round(state.you.w)}</strong> ` +
      `(LATAM ${Math.round(state.latam.w)}), wedge <strong>${Math.round(g)}</strong>. JetSMART's fares never mattered ` +
      `to customers who were paying for what only you offered.`;
    cls = "good";
  } else {
    title = "➖ Coherent but unfinished.";
    body = `You avoided the middle (wedge <strong>${Math.round(g)}</strong>, ${state.whiplash} lane switch` +
      `${state.whiplash === 1 ? "" : "es"}) but never pushed one engine far enough to open real daylight on ` +
      `${dom === "cost" ? "JetSMART" : "LATAM"}. Commitment is a dial, not a checkbox — replay and push it further.`;
    cls = "flat";
  }

  const p = state.profit;
  const rank = [["Sky (you)", p.you], ["LATAM", p.latam], ["JetSMART", p.jet]].sort((a, b) => b[1] - a[1]);
  $("#eventBox").innerHTML = `<strong>Final verdict</strong>`;
  $("#moves").innerHTML = "";
  $("#feedback").innerHTML = "";
  $("#feedback").appendChild(el("div", { class: "feedback " + cls, html:
    `<strong>${title}</strong> ${body}<br>💰 Two-year profit table: ` +
    rank.map(([n, v], i) => `${i + 1}. ${n} $${v.toFixed(1)}m`).join(" · ") + ".",
  }));
  const label = stuck ? "Stuck in the middle" : costLeader ? "Committed cost leader"
    : differentiator ? "Clear differentiator" : "Coherent but unfinished";
  stamp($("#feedback").lastChild);
  const result = { score: Math.round(g), label, display: `wedge ${Math.round(g)}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "⚖️", title: "Stuck in the Middle?", ...result });
  $("#acts").innerHTML = "";
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => location.reload() }, ["↻ Play again"]));
  $("#progress").textContent = "Game over · 8 quarters played";
}

renderRound();
