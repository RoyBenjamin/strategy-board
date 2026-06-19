/* Five Forces Analyzer — Session 2.
   Each force is rated 0 (weak) .. 100 (strong). Stronger forces erode
   industry profitability, so attractiveness = 100 - weighted average of forces. */

import { $, el, slider, bar, scoreColor } from "../../../assets/js/ui.js";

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

const state = Object.fromEntries(FORCES.map((f) => [f.key, 50]));

const slidersEl = $("#sliders");
const readingsEl = $("#readings");
const scoreNum = $("#scoreNum");
const verdict = $("#verdict");
const setGauge = bar($("#gauge"));

FORCES.forEach((f) => {
  slider(slidersEl, {
    label: `${f.emoji} ${f.label}`,
    min: 0, max: 100, value: 50, suffix: "",
    onInput: (v) => { state[f.key] = v; recompute(); },
  });
});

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
