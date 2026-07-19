/* Five Forces Analyzer — Session 2.
   Each force is rated 0 (weak) .. 100 (strong). Stronger forces erode
   industry profitability, so attractiveness = 100 - average of forces.

   Two modes:
   - Sandbox: free exploration + preset industry profiles.
   - Analyst challenge: read an industry vignette, set the five sliders to
     your own read, then get scored per force against an expert profile —
     the thinking is in judging WHICH forces bind, and how hard.            */

import { $, el, slider, bar, scoreColor, feedbackBlock, stamp, countUp } from "../../../assets/js/ui.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { mountByline } from "../../../assets/js/byline.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

mountHowTo({
  type: "framework",
  goal: "Judge how attractive an industry is — before anyone mentions the firm.",
  steps: [
    "Start in <strong>Sandbox</strong>: load a preset industry and drag each force from <em>weak</em> to <em>strong</em>.",
    "Watch the <strong>attractiveness gauge</strong> react — and read the ranked profile to find the <strong>binding force</strong>.",
    "Then switch to the <strong>🎯 Analyst challenge</strong>: read a vignette, set all five sliders to your own read, and submit.",
    "You're scored per force against an expert profile — the misses show you which forces you systematically misjudge.",
  ],
  playingWell: "In challenge mode you can defend every slider with a line from the vignette — and you know which one or two forces cap the industry's profits.",
  idea: "Porter's <strong>Five Forces</strong> — profitability is structural: the same firm earns more or less depending on the industry it sits in, not just how well it executes.",
});

initChallenge();
mountByline();

const FORCES = [
  { key: "rivalry",   label: "Competitive rivalry",        emoji: "⚔️",
    weak: "Few players, differentiated, growing market.",
    strong: "Many equal rivals fighting on price in a flat market." },
  { key: "entrants",  label: "Threat of new entrants",     emoji: "🚪",
    weak: "High barriers: scale, brand, regulation, capital.",
    strong: "Anyone can enter cheaply — no moat." },
  { key: "substitutes", label: "Threat of substitutes",    emoji: "🔄",
    weak: "No good alternative to what the industry offers.",
    strong: "Cheap, convenient substitutes cap prices." },
  { key: "buyers",    label: "Bargaining power of buyers", emoji: "🛒",
    weak: "Many small buyers, low price sensitivity.",
    strong: "Few large buyers who can dictate terms." },
  { key: "suppliers", label: "Bargaining power of suppliers", emoji: "🏭",
    weak: "Many interchangeable suppliers.",
    strong: "Concentrated suppliers of critical inputs." },
];

/* Preset industry profiles — classic teaching examples. Values are
   stylised force strengths (0 weak … 100 strong) chosen so the verdicts
   match the textbook readings (airlines brutal, pharma attractive). */
const PRESETS = [
  { name: "✈️ Airlines",
    note: "Porter's textbook unattractive industry: commodity seats fought on price, price-shopping buyers, and powerful suppliers (an aircraft duopoly, unionised labour).",
    forces: { rivalry: 90, entrants: 60, substitutes: 55, buyers: 80, suppliers: 85 } },
  { name: "💊 Pharma",
    note: "Patents and regulation wall out entrants and imitators, so incumbents keep most of the value — structurally attractive despite payer pressure.",
    forces: { rivalry: 40, entrants: 25, substitutes: 40, buyers: 50, suppliers: 30 } },
  { name: "💻 Enterprise SaaS",
    note: "Switching costs and integration lock buyers in, but low capital needs keep the entry threat real — attractiveness hinges on defending the moat.",
    forces: { rivalry: 55, entrants: 50, substitutes: 40, buyers: 40, suppliers: 35 } },
  { name: "🛒 Grocery retail",
    note: "Razor-thin margins: intense rivalry with discounters, zero switching costs for shoppers — scale lets incumbents squeeze suppliers, but buyers keep the savings.",
    forces: { rivalry: 85, entrants: 55, substitutes: 55, buyers: 70, suppliers: 35 } },
];

/* Analyst-challenge cases: vignette + expert per-force profile with reasons.
   The CSD case mirrors the session's Coca-Cola discussion. */
const CASES = [
  {
    name: "🥤 US carbonated soft drinks (concentrate makers)",
    vignette: "Two giants sell flavoured syrup to bottlers and have fought a famous 'war' for decades — on advertising, never on price. Building a rival brand would take generations; sugar and cans are commodities. Health-conscious consumers increasingly reach for water, energy drinks and juice instead.",
    expert: {
      rivalry:    { v: 35, why: "A duopoly locked in an ad war, not a price war — fierce theatre, gentle economics. Rivalry on marketing keeps margins intact." },
      entrants:   { v: 15, why: "Century-old brands and locked-up distribution make entry near-impossible — the strongest barrier in the profile." },
      substitutes:{ v: 60, why: "The real threat: water, energy drinks, juice. Health trends make substitutes the binding force on future profits." },
      buyers:     { v: 40, why: "Bottlers were historically dependent (and partly owned); consumers are fragmented. Big retailers push back, but concentrate makers hold brand power." },
      suppliers:  { v: 15, why: "Sugar, colour, cans — commodities with many suppliers and zero leverage." },
    },
    takeaway: "This is the session's Coca-Cola question answered: 'coloured, sugared water' outperformed the market for 40 years because the STRUCTURE (weak entrants, weak suppliers, tamed rivalry) kept the value in, and the 'war' with Pepsi was fought where it doesn't destroy profit. The force to watch is substitutes.",
  },
  {
    name: "🛫 Chilean domestic airlines",
    vignette: "One full-service leader, one migrating mid-market carrier, and a new ultra-low-cost entrant that just proved entry is very possible. Passengers price-shop in apps; planes come from two manufacturers; fuel and unionised labour dominate costs. Long, thin geography means buses take a full day where flights take two hours.",
    expert: {
      rivalry:    { v: 85, why: "Three players fighting for the same passengers with an ULCC setting the price floor — rivalry is brutal and price-led." },
      entrants:   { v: 70, why: "JetSMART's arrival is the proof: leasing aircraft and undercutting is a viable entry play. Barriers are modest." },
      substitutes:{ v: 40, why: "Geography softens this one: a 24-hour bus is a weak substitute for a 2-hour flight — weaker than in short-haul Europe." },
      buyers:     { v: 75, why: "App-based price comparison and zero switching costs put buyers firmly in charge of the fare." },
      suppliers:  { v: 80, why: "An aircraft duopoly, volatile fuel, unionised labour — suppliers take their cut before shareholders see any." },
    },
    takeaway: "The Sky Airline backdrop for session 5: a structurally hostile industry where the only defensible position is a cost base rivals can't follow. Note how geography moves ONE force (substitutes) without softening the others.",
  },
  {
    name: "👜 European luxury handbags",
    vignette: "A handful of century-old houses sell status at 10× manufacturing cost. Waiting lists ration demand; nobody discounts. New brands can buy quality craftsmanship but not heritage. Customers see no substitute for the real thing — a cheaper bag carries none of the signal.",
    expert: {
      rivalry:    { v: 25, why: "Houses compete on desirability, never price; discounting would damage everyone and they all know it." },
      entrants:   { v: 20, why: "You can buy craftsmanship; you cannot buy a 1900 founding date. Heritage is an unbuildable barrier." },
      substitutes:{ v: 30, why: "The product is the signal — a great £200 bag doesn't substitute for the status of the real thing." },
      buyers:     { v: 20, why: "Millions of price-insensitive customers queueing for allocation — buyers have essentially no power." },
      suppliers:  { v: 35, why: "Elite ateliers and exotic leathers give some suppliers leverage, but houses integrate backwards to cap it." },
    },
    takeaway: "A mirror image of airlines: every force weak, so incumbents keep almost all the value they create. When you hear 'attractive industry', this profile is what it means structurally.",
  },
  {
    name: "🛵 Food-delivery platforms (restaurant marketplaces)",
    vignette: "Several venture-funded apps chase the same diners with vouchers and the same restaurants with commission discounts. Diners keep three apps installed and follow the deals; restaurants list everywhere and resent every fee. Couriers are courted by all platforms at once, and regulators debate their status. Cooking at home or collecting in person is always an option.",
    expert: {
      rivalry:    { v: 90, why: "A subsidy war: identical services fighting on vouchers is rivalry at its most value-destroying." },
      entrants:   { v: 55, why: "An app is easy; a city-wide network is not. Capital requirements for the subsidy war are the real (moderate) barrier." },
      substitutes:{ v: 65, why: "Cooking, collecting, calling the restaurant directly — cheap substitutes cap what the platform can ever charge." },
      buyers:     { v: 70, why: "Multi-homing diners with three apps and zero loyalty; restaurants that list everywhere. Both sides squeeze the platform." },
      suppliers:  { v: 55, why: "Couriers are shared and regulators may reprice them upward at a stroke — meaningful supplier-side pressure." },
    },
    takeaway: "Preview of session 9: this structure is WHY platforms race to tip the market — only winner-take-most network effects can tame rivalry and buyer power that this profile shows. Structure explains the strategy.",
  },
];

const CASE_TOL_GOOD = 12, CASE_TOL_OK = 25;  // per-force scoring bands

const state = Object.fromEntries(FORCES.map((f) => [f.key, 50]));
let mode = "sandbox";
let caseIdx = 0, caseScore = 0, caseLocked = false;

const slidersEl = $("#sliders");
const readingsEl = $("#readings");
const scoreNum = $("#scoreNum");
const verdict = $("#verdict");
const setGauge = bar($("#gauge"));

const sliderReads = {};
FORCES.forEach((f) => {
  sliderReads[f.key] = slider(slidersEl, {
    label: `${f.emoji} ${f.label}`,
    min: 0, max: 100, value: 50, suffix: "",
    onInput: (v) => { state[f.key] = v; if (mode === "sandbox") clearPreset(); recompute(); },
  });
});

// preset chips
const presetsEl = $("#presets");
const presetNote = $("#presetNote");
PRESETS.forEach((p) => {
  presetsEl.appendChild(
    el("button", { class: "chip", onclick: () => loadPreset(p) }, [p.name])
  );
});

function loadPreset(p) {
  FORCES.forEach((f) => {
    state[f.key] = p.forces[f.key];
    sliderReads[f.key].set(p.forces[f.key]);
  });
  [...presetsEl.children].forEach((b) => b.classList.toggle("sel", b.textContent === p.name));
  presetNote.textContent = p.note;
  recompute();
}

function clearPreset() {
  [...presetsEl.children].forEach((b) => b.classList.remove("sel"));
  presetNote.textContent = "";
}

function recompute() {
  const forces = FORCES.map((f) => state[f.key]);
  const avgPressure = forces.reduce((a, b) => a + b, 0) / forces.length;
  const attractiveness = Math.round(100 - avgPressure);

  scoreNum.textContent = attractiveness;
  scoreNum.style.color = scoreColor(attractiveness);
  setGauge(attractiveness);

  verdict.textContent =
    attractiveness >= 66 ? "🟢 Structurally attractive — incumbents can earn above-average returns." :
    attractiveness >= 33 ? "🟡 Mixed — profits depend on positioning against the strongest forces." :
                           "🔴 Brutal industry — strong forces compete profits away. Differentiate or change the game.";

  // strongest forces to watch
  const ranked = [...FORCES].sort((a, b) => state[b.key] - state[a.key]);
  readingsEl.innerHTML = "";
  ranked.forEach((f) => {
    const v = state[f.key];
    const desc = v >= 55 ? f.strong : v <= 45 ? f.weak : "Balanced — neither a clear threat nor an advantage.";
    const tone = v >= 55 ? "🔴" : v <= 45 ? "🟢" : "🟡";
    readingsEl.appendChild(
      el("div", { style: "margin:10px 0" }, [
        el("strong", {}, [`${tone} ${f.emoji} ${f.label} — ${v}/100`]),
        el("div", { class: "muted" }, [desc]),
      ])
    );
  });
}

/* ---------- analyst challenge ---------- */

function setMode(m) {
  mode = m;
  $("#modeSandbox").classList.toggle("sel", m === "sandbox");
  $("#modeChallenge").classList.toggle("sel", m === "challenge");
  presetsEl.style.display = m === "sandbox" ? "" : "none";
  presetNote.style.display = m === "sandbox" ? "" : "none";
  $("#challengeCase").style.display = m === "challenge" ? "" : "none";
  $("#challengeActs").innerHTML = "";
  $("#challengeFeedback").innerHTML = "";
  $("#modeIntro").textContent = m === "sandbox"
    ? "Start from a real industry, or build your own profile from scratch."
    : "Read the vignette, set all five sliders to your own read of the industry, then submit for a per-force scoring against an expert profile.";
  if (m === "challenge") {
    caseIdx = 0; caseScore = 0;
    startCase();
  } else {
    clearPreset();
  }
}

function startCase() {
  caseLocked = false;
  const c = CASES[caseIdx];
  FORCES.forEach((f) => { state[f.key] = 50; sliderReads[f.key].set(50); });
  recompute();
  $("#challengeCase").innerHTML = "";
  $("#challengeCase").appendChild(el("div", { class: "panel", style: "margin:0 0 14px;padding:14px 18px;border-left:4px solid var(--framework)" }, [
    el("p", { class: "note", style: "margin:0 0 6px" }, [`Case ${caseIdx + 1} of ${CASES.length} · running score ${caseScore}/${caseIdx * 10}`]),
    el("h3", { style: "margin:0 0 6px;font-size:18px" }, [c.name]),
    el("p", { class: "muted", style: "margin:0" }, [c.vignette]),
  ]));
  $("#challengeFeedback").innerHTML = "";
  $("#challengeActs").innerHTML = "";
  $("#challengeActs").appendChild(el("button", { class: "btn primary", onclick: submitCase }, ["Submit my read ▶"]));
}

function submitCase() {
  if (caseLocked) return;
  caseLocked = true;
  const c = CASES[caseIdx];
  let pts = 0;
  const rows = FORCES.map((f) => {
    const yours = state[f.key];
    const ex = c.expert[f.key];
    const diff = Math.abs(yours - ex.v);
    const p = diff <= CASE_TOL_GOOD ? 2 : diff <= CASE_TOL_OK ? 1 : 0;
    pts += p;
    const mark = p === 2 ? "✅" : p === 1 ? "◑" : "❌";
    return `<div style="margin:8px 0"><strong>${mark} ${f.emoji} ${f.label} — you ${yours}, expert ${ex.v}</strong><div class="muted">${ex.why}</div></div>`;
  });
  caseScore += pts;

  $("#challengeFeedback").innerHTML = "";
  $("#challengeFeedback").appendChild(feedbackBlock({
    tone: pts >= 7 ? "good" : pts >= 4 ? "flat" : "bad",
    verdict: `<strong>${pts}/10 for this case.</strong>`,
    why: rows.join("") + `<p class="muted" style="margin:10px 0 0"><strong>💡 The point:</strong> ${c.takeaway}</p>`,
  }));

  $("#challengeActs").innerHTML = "";
  const last = caseIdx >= CASES.length - 1;
  $("#challengeActs").appendChild(el("button", { class: "btn primary", onclick: () => (last ? finishChallenge() : (caseIdx++, startCase())) },
    [last ? "See challenge verdict ▶" : "Next case ▶"]));
}

function finishChallenge() {
  const max = CASES.length * 10;
  const pct = Math.round((caseScore / max) * 100);
  const v =
    pct >= 75 ? "🏆 <strong>Structural analyst.</strong> You read industries the way the framework intends — force by force, from evidence, without letting one loud force drown the profile." :
    pct >= 45 ? "📈 <strong>Decent instincts, uneven calibration.</strong> Check your misses: most people over-rate rivalry (it's the visible force) and under-rate suppliers and substitutes (the quiet ones)." :
    "📚 <strong>Sliders before verdicts.</strong> Re-read each vignette asking one question per force: who could take value from incumbents here, and what would stop them?";
  $("#challengeCase").innerHTML = "";
  const label = pct >= 75 ? "Structural analyst" : pct >= 45 ? "Decent instincts" : "Sliders before verdicts";
  const scoreEl = el("strong", {}, [`0/${max}`]);
  const panel = el("div", { class: "panel center", style: "margin:14px 0 0;padding:18px" }, [
    el("h3", { style: "margin:0 0 8px" }, ["🎯 Challenge complete"]),
    el("p", { class: "muted", style: "margin:0 0 8px" }, ["Final score ", scoreEl, ` (${pct}%).`]),
    el("p", { class: "muted", style: "margin:0", html: v }),
  ]);
  $("#challengeFeedback").innerHTML = "";
  $("#challengeFeedback").appendChild(stamp(panel));
  countUp(scoreEl, caseScore, { format: (n) => `${Math.round(n)}/${max}` });
  const result = { score: caseScore, max, label, display: `${caseScore}/${max}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#challengeFeedback"), { emoji: "🎯", title: "Five Forces — Analyst challenge", ...result });
  $("#challengeActs").innerHTML = "";
  $("#challengeActs").appendChild(el("button", { class: "btn primary", onclick: () => setMode("challenge") }, ["↻ Replay challenge"]));
  $("#challengeActs").appendChild(el("button", { class: "btn ghost", style: "margin-left:8px", onclick: () => setMode("sandbox") }, ["Back to sandbox"]));
}

$("#modeSandbox").addEventListener("click", () => setMode("sandbox"));
$("#modeChallenge").addEventListener("click", () => setMode("challenge"));

recompute();
