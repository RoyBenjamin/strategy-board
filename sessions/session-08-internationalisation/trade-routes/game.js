/* 🐸 Trade Routes — Session 8, internationalisation.

   Frogger across the entry barriers. Before crossing you choose an I–R posture
   and an entry mode; those set how the craft handles and how much value you bank
   on arrival. Two markets: the first rewards integration (close to home), the
   second rewards local responsiveness (distant) — the Zara dilemma.

   Model:  arrivalValue = round(marketSize × fit(posture,market) × timing × modePayoff) − modeCost
   fit is high when the posture matches the market's integration/responsiveness demand;
   `timing` is a decaying first-mover bonus (enter in the window). Mismatch ⇒ low value;
   a hit in a barrier lane costs a life. Real-time, with a turn-based / reduced-motion
   fallback where the world only advances on your move or wait.                         */

import { $, el } from "../../../assets/js/ui.js";
import {
  fitCanvas, GameLoop, Keys, rect, text, beep, setMuted, prefersReducedMotion,
} from "../../../assets/js/arcade.js";
import { mountHowTo } from "../../../assets/js/howto.js";

mountHowTo({
  type: "framework",
  goal: "Get established abroad by matching posture, entry mode and timing to each market.",
  steps: [
    "Pick your <strong>strategy posture</strong> on the integration–responsiveness grid — it sets how your craft handles.",
    "Pick an <strong>entry mode</strong> (export, license, JV, wholly-owned) — each grants an ability and a cost.",
    "Cross the barrier lanes with <span class='kbd'>↑</span> <span class='kbd'>←</span> <span class='kbd'>→</span>; wait for the moving <strong>timing window</strong> — too early or too late costs you.",
    "Market 2 is distant and demands local responsiveness — <strong>re-fit your setup</strong> before crossing again.",
  ],
  playingWell: "You change posture and mode between markets because the markets differ — fit banks more value than speed.",
  idea: "The <strong>integration–responsiveness framework + entry modes</strong> — internationalisation succeeds when strategy, entry mode and timing all match the specific market (the Zara dilemma), not when one playbook is exported everywhere.",
});

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

/* --------------------------- choices --------------------------- */
const POSTURES = {
  international: { name: "International", blurb: "Cheap, light — export the home model. Fragile abroad.", hopCd: 0.13, half: 0.46 },
  multidomestic: { name: "Multidomestic", blurb: "Locally adaptive, nimble dodger — but slow and costly to copy.", hopCd: 0.19, half: 0.27 },
  global: { name: "Global", blurb: "Fast, standardised, low-cost — but rigid; squashed by local rivals.", hopCd: 0.10, half: 0.5 },
  transnational: { name: "Transnational", blurb: "Integrated AND responsive. Balanced, but costly to build.", hopCd: 0.15, half: 0.36 },
};
const MODES = {
  export:  { name: "Export",       blurb: "Quick hop, low commitment. Can be knocked back.",       cost: 10, payoff: 1.0 },
  license: { name: "License",      blurb: "A licensee clears the regulatory lanes — but you share the payoff.", cost: 8,  payoff: 0.55 },
  jv:      { name: "Joint venture",blurb: "A local partner clears one local hazard lane for you.",  cost: 22, payoff: 1.0 },
  wholly:  { name: "Wholly-owned", blurb: "Slow and pricey, but banks the most value.",            cost: 42, payoff: 1.4, slow: 1.35 },
};

// fit(posture → demand). m0 demands integration, m1 demands responsiveness.
const FIT = {
  integration:    { global: 1.0, transnational: 0.85, international: 0.72, multidomestic: 0.6 },
  responsiveness: { multidomestic: 1.0, transnational: 0.9, international: 0.62, global: 0.5 },
};
const MARKETS = [
  { name: "Near market — culturally close", size: 100, demand: "integration", speedMul: 1.0 },
  { name: "Distant market — high cultural distance", size: 150, demand: "responsiveness", speedMul: 1.25 },
];

const COLS = 11, ROWS = 8;          // row 0 = home (bottom), row 7 = abroad (goal)
const STEP = 0.42;                  // worldClock advanced per action in turn-based mode
const TIMING_HI = 1.3, TIMING_LO = 0.75, TIMING_DECAY = 0.03;

// barrier lanes by row. type 'traffic' = moving blocks; 'timing' = wall with a moving gap.
const LANES = {
  1: { label: "Tariffs",            type: "traffic", dir: 1,  speed: 1.5, period: 4.0, bar: 1.6, local: false },
  2: { label: "Regulation",         type: "traffic", dir: -1, speed: 1.8, period: 3.6, bar: 1.5, local: false },
  3: { label: "Cultural distance",  type: "traffic", dir: 1,  speed: 2.4, period: 3.2, bar: 1.4, local: true },
  4: { label: "Entrenched rivals",  type: "traffic", dir: -1, speed: 2.8, period: 3.0, bar: 1.3, local: true },
  5: { label: "Local median",       type: "safe" },
  6: { label: "Timing window",      type: "timing",  dir: 1,  speed: 1.1, gap: 2.6 },
};

/* ----------------------------- state ----------------------------- */
const canvas = $("#screen");
let W = 0, H = 0, cellW = 0, rowH = 0;
function refit() { const d = fitCanvas(canvas); W = d.w; H = d.h; cellW = W / COLS; rowH = H / ROWS; }
refit();
window.addEventListener("resize", refit);

const keys = new Keys();
let postureKey = "transnational", modeKey = "export";
let turnBased = false;
let scene = "select";    // select | playing | won | over
let s = null;

function init() {
  const cleared = new Set();
  if (modeKey === "jv") cleared.add(Math.random() < 0.5 ? 3 : 4);   // partner clears a local lane
  if (modeKey === "license") { cleared.add(1); cleared.add(2); }     // licensee handles tariffs + regulation
  s = {
    marketIdx: 0, score: 0, lives: 3,
    col: 5, row: 0,
    worldClock: 0, hopTimer: 0,
    timing: TIMING_HI,
    cleared,
    banner: null, flash: 0,
  };
}

/* ------------------------- selection UI ------------------------- */
function buildPickers() {
  const pp = $("#postures"); pp.innerHTML = "";
  Object.entries(POSTURES).forEach(([k, v]) => {
    pp.appendChild(el("button", {
      class: "opt" + (k === postureKey ? " sel" : ""), onclick: () => { postureKey = k; syncPickers(); },
    }, [el("b", {}, [v.name]), el("span", {}, [v.blurb])]));
  });
  const mp = $("#modes"); mp.innerHTML = "";
  Object.entries(MODES).forEach(([k, v]) => {
    mp.appendChild(el("button", {
      class: "opt" + (k === modeKey ? " sel" : ""), onclick: () => { modeKey = k; syncPickers(); },
    }, [el("b", {}, [v.name]), el("span", {}, [`${v.blurb} · cost ${v.cost}`])]));
  });
}
function syncPickers() {
  [...$("#postures").children].forEach((b, i) => b.classList.toggle("sel", Object.keys(POSTURES)[i] === postureKey));
  [...$("#modes").children].forEach((b, i) => b.classList.toggle("sel", Object.keys(MODES)[i] === modeKey));
}

/* --------------------------- helpers --------------------------- */
function laneSpeed(lane) { return lane.speed * MARKETS[s.marketIdx].speedMul; }
function isSafeRow(row) {
  if (row === 0 || row === ROWS - 1) return true;
  const lane = LANES[row];
  if (!lane || lane.type === "safe") return true;
  if (s.cleared.has(row)) return true;
  return false;
}

// wrapped distance from a cell-x to the nearest block centre in a traffic lane
function distToBlock(lane, px) {
  const p = lane.period;
  const offset = ((laneSpeed(lane) * lane.dir * s.worldClock) % p + p) % p;
  const m = ((px - offset) % p + p) % p;
  return Math.min(m, p - m);
}
function gapCentre(lane) { return ((laneSpeed(lane) * lane.dir * s.worldClock) % COLS + COLS) % COLS; }

// pure collision test for an arbitrary position/time — lets us check a hop before taking it
function collideAt(row, col, wc) {
  if (isSafeRow(row)) return false;
  const lane = LANES[row];
  const px = col + 0.5;
  const ph = POSTURES[postureKey].half;
  if (lane.type === "traffic") {
    const p = lane.period;
    const offset = ((laneSpeed(lane) * lane.dir * wc) % p + p) % p;
    const m = ((px - offset) % p + p) % p;
    return Math.min(m, p - m) < lane.bar / 2 + ph;
  }
  if (lane.type === "timing") {                 // hit the wall unless aligned with the gap
    const gc = ((laneSpeed(lane) * lane.dir * wc) % COLS + COLS) % COLS;
    let d = Math.abs(px - gc);
    d = Math.min(d, COLS - d);
    return d > lane.gap / 2;                     // outside the window ⇒ blocked/knocked
  }
  return false;
}
function collides() { return collideAt(s.row, s.col, s.worldClock); }

/* ---------------------------- update --------------------------- */
function update(dt) {
  if (scene !== "playing") return;
  const mode = MODES[modeKey];
  const hopCd = POSTURES[postureKey].hopCd * (mode.slow || 1);

  // input — discrete hops; Space = wait (advances the world in turn-based)
  let mv = null;
  if (keys.pressed("up")) mv = { dc: 0, dr: 1 };
  else if (keys.pressed("down")) mv = { dc: 0, dr: -1 };
  else if (keys.pressed("left")) mv = { dc: -1, dr: 0 };
  else if (keys.pressed("right")) mv = { dc: 1, dr: 0 };
  else if (keys.pressed("space") && turnBased) mv = { dc: 0, dr: 0 };

  if (mv && (turnBased || s.hopTimer <= 0)) {
    s.col = clamp(s.col + mv.dc, 0, COLS - 1);
    s.row = clamp(s.row + mv.dr, 0, ROWS - 1);
    s.hopTimer = hopCd;
    if (mv.dr !== 0 || mv.dc !== 0) beep({ freq: 480, ms: 30, gain: 0.02 });
    if (turnBased) { s.worldClock += STEP; s.timing = Math.max(TIMING_LO, s.timing - TIMING_DECAY * 1.4); }
  }
  if (s.hopTimer > 0) s.hopTimer -= dt;

  if (!turnBased) {
    s.worldClock += dt;
    s.timing = Math.max(TIMING_LO, s.timing - TIMING_DECAY * dt);
  }

  if (collides()) hit();
  else if (s.row === ROWS - 1) captureMarket();

  if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 2);
}

function hit() {
  s.lives--;
  if (!prefersReducedMotion()) s.flash = 0.5;
  beep({ type: "sawtooth", freq: 130, ms: 200, gain: 0.05 });
  if (s.lives <= 0) { scene = "over"; beep({ type: "sawtooth", freq: 90, ms: 460, gain: 0.06 }); return; }
  s.row = 0;                                   // knocked back to the home market
  s.banner = { text: "Knocked back — barrier hit", until: loop.time + 1.4 };
}

function captureMarket() {
  const market = MARKETS[s.marketIdx];
  const mode = MODES[modeKey];
  const fit = FIT[market.demand][postureKey];
  const gross = market.size * fit * s.timing * mode.payoff;
  const value = Math.round(gross) - mode.cost;
  s.score += value;
  s.lastFit = fit;
  beep({ freq: 740, ms: 140, gain: 0.05 });

  if (s.marketIdx >= MARKETS.length - 1) { scene = "won"; return; }
  s.marketIdx++;
  s.row = 0; s.col = 5; s.worldClock = 0; s.timing = TIMING_HI;
  s.banner = { text: `Market captured: +${value}. Next: ${MARKETS[s.marketIdx].name}`, until: loop.time + 2.6 };
}

/* ---------------------------- render --------------------------- */
function render() {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  rect(ctx, 0, 0, W, H, "--paper-3");
  if (scene === "select") { drawSelectHint(ctx); return; }

  // rows (bottom row 0 is at the bottom of the canvas)
  for (let r = 0; r < ROWS; r++) {
    const y = H - (r + 1) * rowH;
    if (r === 0) rect(ctx, 0, y, W, rowH, "rgba(14,107,87,0.10)");
    else if (r === ROWS - 1) rect(ctx, 0, y, W, rowH, "rgba(45,75,196,0.10)");
    else if (s.cleared.has(r)) rect(ctx, 0, y, W, rowH, "rgba(14,107,87,0.07)");
    else if (r % 2 === 0) rect(ctx, 0, y, W, rowH, "rgba(21,25,30,0.025)");
    drawLane(ctx, r, y);
  }

  // player
  const py = H - (s.row + 1) * rowH;
  const pcol = POSTURES[postureKey];
  const half = pcol.half * cellW;
  const cx = s.col * cellW + cellW / 2, cyc = py + rowH / 2;
  rect(ctx, cx - half, cyc - rowH * 0.32, half * 2, rowH * 0.64, "--framework");
  text(ctx, postureKey[0].toUpperCase(), cx, cyc + 4, { size: 13, color: "--paper", align: "center", weight: "700" });

  drawHud(ctx);
  if (s.banner && loop.time < s.banner.until) {
    text(ctx, s.banner.text, W / 2, H - 6, { size: 13, color: "--ink", align: "center", weight: "700" });
  }
  if (s.flash > 0 && !prefersReducedMotion()) { ctx.fillStyle = `rgba(178,58,46,${s.flash * 0.5})`; ctx.fillRect(0, 0, W, H); }

  if (loop.paused && scene === "playing") overlay(ctx, "PAUSED", "Press P to resume");
  if (scene === "won") endScreen(ctx, true);
  if (scene === "over") endScreen(ctx, false);
}

function drawLane(ctx, r, y) {
  const lane = LANES[r];
  if (!lane) return;
  // left label
  text(ctx, lane.label, 6, y + 13, { size: 10, color: "--muted", weight: "600" });
  if (s.cleared.has(r)) { text(ctx, "cleared", W - 6, y + 13, { size: 10, color: "--good", align: "right", weight: "600" }); return; }
  if (lane.type === "traffic") {
    const p = lane.period;
    const offset = ((laneSpeed(lane) * lane.dir * s.worldClock) % p + p) % p;
    const col = lane.local ? "--simulation" : "--ink";
    for (let k = -1; k * p + offset < COLS + p; k++) {
      const centre = k * p + offset;
      rect(ctx, (centre - lane.bar / 2) * cellW, y + rowH * 0.2, lane.bar * cellW, rowH * 0.6, col);
    }
  } else if (lane.type === "timing") {
    const gc = gapCentre(lane);
    // draw wall everywhere except the gap window
    for (let c = 0; c < COLS; c++) {
      let d = Math.abs(c + 0.5 - gc); d = Math.min(d, COLS - d);
      if (d > lane.gap / 2) rect(ctx, c * cellW + 1, y + rowH * 0.18, cellW - 2, rowH * 0.64, "--bad");
    }
    text(ctx, "▼ window ▼", gc * cellW, y + rowH - 4, { size: 9, color: "--good", align: "center", weight: "700" });
  }
}

function drawHud(ctx) {
  rect(ctx, 0, 0, W, 22, "--paper-2");
  const m = MARKETS[s.marketIdx];
  const fit = FIT[m.demand][postureKey];
  text(ctx, `SCORE ${s.score}`, 8, 15, { size: 12, color: "--ink", weight: "700" });
  text(ctx, `${POSTURES[postureKey].name} · ${MODES[modeKey].name}`, W / 2, 15, { size: 11, color: "--muted", align: "center", weight: "600" });
  text(ctx, "♥".repeat(Math.max(0, s.lives)), W - 8, 15, { size: 13, color: "--bad", align: "right", weight: "700" });
  // market + fit + timing line
  text(ctx, `${m.name}  ·  needs ${m.demand}`, 8, 36, { size: 11, color: "--ink", weight: "600" });
  const fitCol = fit >= 0.85 ? "--good" : fit >= 0.65 ? "--warn" : "--bad";
  text(ctx, `posture fit ${(fit * 100).toFixed(0)}%`, 8, 50, { size: 11, color: fitCol, weight: "700" });
  // timing bar
  const tw = 120, tx = W - tw - 8;
  text(ctx, "timing", tx - 4, 50, { size: 10, color: "--muted", align: "right" });
  rect(ctx, tx, 42, tw, 8, "--rule");
  const tp = (s.timing - TIMING_LO) / (TIMING_HI - TIMING_LO);
  rect(ctx, tx, 42, tw * tp, 8, tp > 0.5 ? "--good" : "--warn");
}

function drawSelectHint(ctx) {
  text(ctx, "Choose a posture + entry mode above,", W / 2, H / 2 - 14, { size: 15, color: "--ink", align: "center", weight: "700" });
  text(ctx, "then press ▶ Start crossing.", W / 2, H / 2 + 12, { size: 14, color: "--muted", align: "center" });
}

function overlay(ctx, t, sub) {
  ctx.fillStyle = "rgba(20,25,30,0.55)"; ctx.fillRect(0, 0, W, H);
  text(ctx, t, W / 2, H / 2 - 6, { size: 26, color: "--paper", align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 22, { size: 13, color: "--paper", align: "center" });
}

function endScreen(ctx, won) {
  ctx.fillStyle = "rgba(20,25,30,0.74)"; ctx.fillRect(0, 0, W, H);
  const avgFit = (FIT[MARKETS[0].demand][postureKey] + FIT[MARKETS[1].demand][postureKey]) / 2;
  let verdict, vcol, sub;
  if (won && postureKey === "transnational") {
    verdict = "TRANSNATIONAL DONE RIGHT"; vcol = "--good";
    sub = "Integrated yet locally responsive — the balance Zara strikes.";
  } else if (won && avgFit >= 0.8) {
    verdict = "WELL MATCHED"; vcol = "--good";
    sub = "Your posture fit both markets — value captured, barriers cleared.";
  } else if (!won && postureKey === "global") {
    verdict = "GLOBAL RIGIDITY SQUASHED"; vcol = "--bad";
    sub = "A standardised model got squashed by local rivals where responsiveness was the demand.";
  } else if (!won) {
    verdict = "KNOCKED OUT AT THE BORDER"; vcol = "--bad";
    sub = "Posture, mode or timing didn't fit the market. Read the field before you charge in.";
  } else {
    verdict = "ARRIVED — BUT MISMATCHED"; vcol = "--warn";
    sub = "You crossed, but your posture didn't fit one market. Match posture to each market's demand.";
  }
  text(ctx, won ? "ESTABLISHED ABROAD" : "GAME OVER", W / 2, H / 2 - 56, { size: 26, color: "--paper", align: "center", weight: "800" });
  text(ctx, verdict, W / 2, H / 2 - 22, { size: 19, color: vcol, align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 4, { size: 12.5, color: "--paper", align: "center" });
  text(ctx, `Value captured: ${s.score}`, W / 2, H / 2 + 34, { size: 14, color: "--paper", align: "center", weight: "700" });
  text(ctx, "Press Start (or Space) to try a different approach ▶", W / 2, H / 2 + 62, { size: 12, color: "--paper", align: "center" });
}

/* ------------------------- loop + controls ------------------------- */
const loop = new GameLoop({ update, render });
loop.start();

const startBtn = $("#startBtn"), pauseBtn = $("#pauseBtn"), statusLine = $("#statusLine"), tbBox = $("#turnBased");

if (prefersReducedMotion()) { turnBased = true; tbBox.checked = true; }
tbBox.addEventListener("change", () => { turnBased = tbBox.checked; });

function start() {
  init();
  scene = "playing"; loop.paused = false;
  pauseBtn.disabled = false;
  startBtn.textContent = "↻ Restart";
  statusLine.textContent = turnBased ? "Turn-based: each move advances the barriers." : "Real-time: barriers move — time your hops.";
  canvas.focus();
}
function togglePause() { if (scene !== "playing") return; loop.togglePause(); pauseBtn.textContent = loop.paused ? "▶ Resume" : "⏸ Pause"; }

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", togglePause);
window.addEventListener("keydown", (e) => {
  const k = (e.key || "").toLowerCase();
  if (k === "p") togglePause();
  else if (k === "m") setMuted(false);
  else if ((k === "enter" || (k === " " && scene !== "playing"))) { if (scene !== "playing") { e.preventDefault(); start(); } }
});

buildPickers();

// test seam (gated)
if (typeof location !== "undefined" && new URLSearchParams(location.search).has("test")) {
  window.__tr = {
    scene: () => scene, state: () => s, start,
    setChoice: (p, m) => { postureKey = p; modeKey = m; syncPickers(); },
    setTurnBased: (v) => { turnBased = v; tbBox.checked = v; },
    move: (k) => window.dispatchEvent(new KeyboardEvent("keydown", { key: k })),
    // would moving by (dr,dc) collide, given the turn-based world advance?
    probe: (dr, dc) => collideAt(clamp(s.row + dr, 0, ROWS - 1), clamp(s.col + dc, 0, COLS - 1), s.worldClock + (turnBased ? STEP : 0)),
  };
}
