/* 🧭 Strategy Compass — Session 10, strategy in uncertain environments.

   Six environment vignettes. For each, the player makes two diagnoses:
     1. The level of RESIDUAL uncertainty (1–4, Courtney/Kirkland/Viguerie) —
        what remains after the best possible analysis.
     2. The STRATEGY STYLE the environment rewards (Reeves et al.'s palette:
        classical / adaptive / visionary / shaping / renewal), i.e. the answer
        to "can I predict it?" × "can I change it?" (+ the harshness override).
   Adjacent uncertainty levels earn partial credit; feedback explains the
   signals that force each answer.                                            */

import { $, el, feedbackBlock, stamp } from "../../../assets/js/ui.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { mountByline } from "../../../assets/js/byline.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

mountHowTo({
  type: "framework",
  goal: "Diagnose six environments — residual uncertainty level + the strategy style each one rewards.",
  steps: [
    "Read the vignette's <strong>signals</strong>; the field guide on the right defines the levels and styles.",
    "Ask: after the best possible analysis, <strong>how much uncertainty remains</strong>? Pick level 1–4.",
    "Ask: <strong>can I predict it? can anyone change it? are we even solvent?</strong> Pick the style.",
    "Lock in, read the expert diagnosis, and carry the misses into the next round.",
  ],
  playingWell: "You diagnose before you strategise — and you can name the signal that ruled each style out, not just the one that ruled it in.",
  idea: "<strong>Match the strategy style to the environment</strong> — there is no universally right way to do strategy; planning in chaos and improvising in stability are both expensive mistakes.",
});
initChallenge();
mountByline();

/* ---------- options ---------- */

const LEVELS = [
  { key: 1, label: "Level 1 — a clear-enough future" },
  { key: 2, label: "Level 2 — a few alternate futures" },
  { key: 3, label: "Level 3 — a range of futures" },
  { key: 4, label: "Level 4 — true ambiguity" },
];
const STYLES = [
  { key: "classical", label: "Classical — analyse, plan, position" },
  { key: "adaptive", label: "Adaptive — experiment, keep options open" },
  { key: "visionary", label: "Visionary — commit big, build the future" },
  { key: "shaping", label: "Shaping — orchestrate the ecosystem" },
  { key: "renewal", label: "Renewal — survive first, strategise second" },
];

/* ---------- vignettes ---------- */

const CASES = [
  {
    tag: "Heavy industry · stable", title: "🏗️ Meseta Cement",
    brief: "You lead strategy for one half of a regional cement duopoly.",
    evidence: [
      "Demand tracks construction permits and GDP — your five-year forecasts have landed within 3% for a decade.",
      "Transport costs and environmental permitting make new entry effectively impossible.",
      "The technology hasn't changed meaningfully in thirty years.",
      "Neither producer can move the market; you both price around the cycle.",
    ],
    level: 1, style: "classical",
    explain: "Every signal says predictable (forecasts that land) and non-malleable (nobody moves this market). Residual uncertainty is LEVEL 1: one future, forecastable within a margin. That's the home turf of CLASSICAL strategy — scale, position, cost curves, five-year plans. The mistake to avoid here is the fashionable one: 'being agile' in a world that rewards commitment just adds cost.",
  },
  {
    tag: "Consumer · trend-driven", title: "👟 Velocity Drops",
    brief: "You run a sneaker-and-streetwear retailer whose demand is made and unmade by internet culture.",
    evidence: [
      "Last year's best-seller category didn't exist eighteen months ago.",
      "Virality decides winners, and nobody — not even the platforms — reliably manufactures it.",
      "Your systems can spin up a test drop in two weeks at trivial cost.",
      "Deep inventory commitments have burned every player that made them.",
    ],
    level: 3, style: "adaptive",
    explain: "Unpredictable (the hits can't be forecast, only discovered) and non-malleable (you can't make virality happen) — the ADAPTIVE quadrant. Residual uncertainty is LEVEL 3: next season's demand sits in a range no shortlist of scenarios captures. So the capability that matters is experimentation speed: cheap tests, fast reads, quick scale-up of whatever works, and no bet-the-company inventory positions.",
  },
  {
    tag: "Deep tech · pre-market", title: "✈️ AeroLift",
    brief: "Your funded eVTOL air-taxi venture must decide how hard to commit before the market exists.",
    evidence: [
      "The certification pathway is published; the realistic outcomes are approval in 2028 or 2031.",
      "Battery and noise roadmaps are engineering problems with visible trajectories, not mysteries.",
      "There is no market yet — whoever builds the vertiports, standards and public trust will create it.",
      "Two undecided city governments are actively looking for a partner to define the rules with.",
    ],
    level: 2, style: "visionary",
    explain: "The future is broadly foreseeable (published pathways, visible engineering roadmaps) — residual uncertainty is LEVEL 2, hinging on a few discrete outcomes like the certification date. And the environment is highly malleable: the market won't exist until someone builds it. Predictable + malleable = VISIONARY: commit early and big, define the standards, and let the discrete risks (2028 vs 2031) be managed with staging — not used as an excuse to wait.",
  },
  {
    tag: "Fintech · standards up for grabs", title: "🏦 LedgerLink",
    brief: "Open-banking regulation just forced the banks to open their APIs, and you're one of thirty startups in the scrum.",
    evidence: [
      "Nobody can predict which use-cases, business models or players will win.",
      "The technical and commercial standards are still unwritten — the ecosystem is up for grabs.",
      "Banks, merchants and developers are all looking for someone to coordinate around.",
      "Your platform could become the hub others build on — if you recruit them before rivals do.",
    ],
    level: 3, style: "shaping",
    explain: "Unpredictable (LEVEL 3 — a range of futures no scenario list pins down) but highly malleable: the standards don't exist yet, and everyone is looking for a coordinator. Unpredictable + malleable = SHAPING: don't try to pick the future, orchestrate it — build the platform, recruit the complementors, set the standards, and let the ecosystem's collective weight bend the odds your way.",
  },
  {
    tag: "Retail · distressed", title: "🏬 Hartmann & Sons",
    brief: "You've just been parachuted into a 140-year-old department-store group.",
    evidence: [
      "Like-for-like sales are down 30% over three years; footfall keeps falling.",
      "Cash covers roughly eighteen months of operations; lenders have hired advisers.",
      "Two of your four store leases can be exited next year; the flagship cannot.",
      "The board wants a bold digital-transformation vision presented next quarter.",
    ],
    level: 2, style: "renewal",
    explain: "The trap is the board's request: visions are for companies that will exist in three years. When viability itself is in question, harshness OVERRIDES the predictability–malleability grid — this is RENEWAL: stop the bleeding, shed the leases, restore cash, and only then choose a style for what remains. Residual uncertainty is LEVEL 2: the discrete futures are turnaround or administration, and your job is to make the first one true.",
  },
  {
    tag: "Emerging tech · day one", title: "🧬 Qubit Services",
    brief: "You lead strategy at a mid-size IT-services firm the week after a credible quantum-computing breakthrough is announced.",
    evidence: [
      "Serious analysts disagree not just on timing but on what the technology will even be used for.",
      "Nobody can yet list the future market's segments, players or economics.",
      "As a services firm, you have no lab and no standards leverage — you won't shape this.",
      "Talent with adjacent skills is cheap to hire this quarter; small client pilots cost little.",
    ],
    level: 4, style: "adaptive",
    explain: "This is LEVEL 4 — true ambiguity: the dimensions of the future can't even be enumerated yet, so scenario planning has nothing to hold onto. And you have no lever to shape it (no lab, no standards seat). Unpredictable + non-malleable = ADAPTIVE, played at level-4 intensity: cheap options — hire the adjacent talent, run tiny pilots, watch the signals — and the discipline NOT to make the big bet everyone's excitement is demanding. Ambiguity punishes both paralysis and heroics.",
  },
];

/* ---------- state & rendering ---------- */

let idx = 0, score = 0;
const MAXPTS = CASES.length * 4;
const dims = { level: 0, style: 0 };
let picks = { level: null, style: null };

function chipGroup(mount, options, dim) {
  const btns = options.map((o, i) =>
    el("button", { class: "q-option", style: "display:inline-block;width:auto;margin:4px 6px 4px 0;padding:8px 12px;font-size:14px",
      onclick: () => {
        picks[dim] = o.key;
        btns.forEach((b, bi) => { b.classList.toggle("sel", bi === i); b.style.borderColor = bi === i ? "var(--ink)" : ""; });
        const ready = picks.level !== null && picks.style !== null;
        const lock = $("#lockBtn");
        if (lock) lock.disabled = !ready;
      } }, [o.label]));
  btns.forEach((b) => mount.appendChild(b));
}

function renderCase() {
  const c = CASES[idx];
  picks = { level: null, style: null };
  $("#feedback").innerHTML = "";
  $("#acts").innerHTML = "";
  $("#progress").textContent = `Environment ${idx + 1} of ${CASES.length}`;

  const box = $("#case");
  box.innerHTML = "";
  box.appendChild(el("span", { class: "case__tag" }, [c.tag]));
  box.appendChild(el("h3", {}, [c.title]));
  box.appendChild(el("p", { class: "muted", style: "margin:0 0 4px" }, [c.brief]));
  box.appendChild(el("ul", { class: "evidence" }, c.evidence.map((e) => el("li", {}, [e]))));

  const d1 = el("div", { class: "decision" }, [
    el("h4", {}, ["1️⃣ Residual uncertainty — after the best possible analysis, what's left?"]),
  ]);
  chipGroup(d1, LEVELS, "level");
  box.appendChild(d1);

  const d2 = el("div", { class: "decision" }, [
    el("h4", {}, ["2️⃣ Strategy style — what does this environment reward?"]),
    el("p", { class: "hintline" }, ["can you predict it? can anyone change it? are you even solvent?"]),
  ]);
  chipGroup(d2, STYLES, "style");
  box.appendChild(d2);

  box.appendChild(el("div", { class: "center", style: "margin-top:14px" }, [
    el("button", { class: "btn primary", id: "lockBtn", disabled: "true", onclick: lockIn }, ["Lock in the diagnosis ▶"]),
  ]));
}

function lockIn() {
  const c = CASES[idx];
  let pts = 0;
  const marks = [];
  if (picks.level === c.level) { pts += 2; dims.level++; marks.push("✅ uncertainty level"); }
  else if (Math.abs(picks.level - c.level) === 1) { pts += 1; marks.push(`◑ one level off (expert: level ${c.level})`); }
  else marks.push(`❌ uncertainty level (expert: level ${c.level})`);
  if (picks.style === c.style) { pts += 2; dims.style++; marks.push("✅ strategy style"); }
  else marks.push(`❌ style (expert: ${STYLES.find((s) => s.key === c.style).label})`);
  score += pts;
  $("#scoreline").textContent = `Score ${score} / ${(idx + 1) * 4}`;

  $("#case").querySelectorAll("button").forEach((b) => (b.disabled = true));
  const cls = pts >= 3 ? "good" : pts >= 2 ? "flat" : "bad";
  $("#feedback").appendChild(feedbackBlock({
    tone: cls,
    verdict: `<strong>${pts}/4 points</strong> — ${marks.join(" · ")}.`,
    why: `<strong>The expert diagnosis:</strong> ${c.explain}`,
  }));

  const last = idx >= CASES.length - 1;
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => (last ? finish() : next()) },
    [last ? "See the debrief ▶" : "Next environment ▶"]));
}

function next() { idx++; renderCase(); }

function finish() {
  const pct = Math.round((score / MAXPTS) * 100);
  const verdict =
    pct >= 80 ? `🏆 <strong>Environment reader.</strong> You diagnosed before you strategised — level first, style second, and no favourite playbook forced onto the wrong world. That two-question discipline is the whole framework.` :
    pct >= 50 ? `📈 <strong>Getting there.</strong> You read ${dims.style}/${CASES.length} styles and ${dims.level}/${CASES.length} levels correctly. Replay and, before choosing, say out loud which signals answer "can I predict it?" and which answer "can I change it?" — misdiagnoses usually mean the two got blended.` :
    `📚 <strong>One playbook, six worlds.</strong> Most rounds got the same style you'd probably use at work. That's the exact failure mode the framework exists to catch — re-read the field guide and replay.`;

  $("#case").innerHTML = "";
  $("#case").appendChild(el("h3", {}, ["🧭 Diagnosis debrief"]));
  $("#case").appendChild(el("p", { class: "muted", html:
    `Final score <strong>${score}/${MAXPTS}</strong> (${pct}%) · uncertainty levels ${dims.level}/${CASES.length} · styles ${dims.style}/${CASES.length}.` }));
  $("#feedback").innerHTML = "";
  $("#feedback").appendChild(el("div", { class: "feedback " + (pct >= 80 ? "good" : pct >= 50 ? "flat" : "bad"), html: verdict }));
  const label = pct >= 80 ? "Environment reader" : pct >= 50 ? "Getting there" : "One playbook, six worlds";
  stamp($("#feedback").lastChild);
  const result = { score, max: MAXPTS, label, display: `${score}/${MAXPTS}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "🧭", title: "Strategy Compass", ...result });
  $("#acts").innerHTML = "";
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => location.reload() }, ["↻ Play again"]));
  $("#progress").textContent = "Game over · 6 environments diagnosed";
}

renderCase();
