/* Five Forces Analyzer — Session 2.
   Each force is rated 0 (weak) .. 100 (strong). Stronger forces erode
   industry profitability, so attractiveness = 100 - weighted average of forces. */

import { $, el, slider, bar, scoreColor } from "../../../assets/js/ui.js";
import { mountHowTo } from "../../../assets/js/howto.js";

mountHowTo({
  type: "framework",
  goal: "Judge how attractive an industry is — before anyone mentions the firm.",
  steps: [
    "Load a <strong>preset industry</strong> (airlines, pharma…) or start from scratch.",
    "Drag each force from <em>weak</em> (good for incumbents) to <em>strong</em> (squeezes profits).",
    "Watch the <strong>attractiveness gauge</strong> react as the structure changes.",
    "Read the ranked profile below — the strongest force is the <strong>binding</strong> one.",
  ],
  playingWell: "You can name the one or two forces capping profits, and say what a firm could do to weaken them.",
  idea: "Porter's <strong>Five Forces</strong> — profitability is structural: the same firm earns more or less depending on the industry it sits in, not just how well it executes.",
});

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

const state = Object.fromEntries(FORCES.map((f) => [f.key, 50]));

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
    onInput: (v) => { state[f.key] = v; clearPreset(); recompute(); },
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

recompute();
