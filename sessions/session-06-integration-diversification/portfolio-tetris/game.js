/* 🧱 Portfolio Tetris — Session 6, integration & diversification.

   Drop-style portfolio puzzle (cerebral, no reflex). Each candidate business is
   gated by Porter's logic before you place it: the better-off test (does the parent
   add value?) and the ownership test (must you own it, vs ally/contract?). Acquire
   the pieces that pass; walk away from the rest — forcing a bad fit drops "junk" you
   can't clear. A row clears only when it's full, all parent-fit, and balanced (a mix
   of cash generators and cash users). Junk piles up into a conglomerate discount and
   tops you out. Score = cumulative portfolio value.                                    */

import { $, el } from "../../../assets/js/ui.js";
import { fitCanvas, GameLoop, Keys, rect, text, beep, setMuted, prefersReducedMotion } from "../../../assets/js/arcade.js";
import { mountHowTo } from "../../../assets/js/howto.js";

mountHowTo({
  type: "framework",
  goal: "Build a coherent portfolio — acquire only what your parent makes better off.",
  steps: [
    "Each falling block is a <strong>candidate business</strong>; a gate first asks the <strong>better-off</strong> and <strong>ownership</strong> tests.",
    "<span class='kbd'>Y</span> acquire the ones that pass · <span class='kbd'>N</span> walk away from the ones that don't (walking away scores a discipline bonus).",
    "Place with <span class='kbd'>←</span> <span class='kbd'>→</span>, drop with <span class='kbd'>Space</span>/<span class='kbd'>↓</span>.",
    "A row clears only when it's <strong>full, parent-fit and balanced</strong> (cash cows funding stars) — forced bad fits become junk that stacks.",
  ],
  playingWell: "You walk away often. Passing on a bad deal beats bolting on growth — sprawl tops the stack out.",
  idea: "<strong>Porter's tests + parenting advantage (BCG / Ashridge)</strong> — a business belongs in your portfolio only if you make it better off <em>and</em> you actually need to own it; everything else is di-worse-ification.",
});

const COLS = 6, ROWS = 10;
const SECTORS = ["Snacks", "Logistics", "Retail", "SaaS", "Packaging", "Beverages", "Apparel", "Media", "Hazelnuts", "Ammo"];
const TYPES = [
  { k: "cow",   label: "Cash cow",      role: "gen",  glyph: "$", color: "--good" },
  { k: "star",  label: "Star",          role: "user", glyph: "★", color: "--quiz" },
  { k: "qmark", label: "Question mark",  role: "user", glyph: "?", color: "--warn" },
  { k: "vi",    label: "Supplier (VI)",  role: "vi",   glyph: "⛓", color: "--framework" },
];

const BASE = { cow: 12, star: 10, qmark: 8, vi: 14 };
const SOFT_CAP = 22;        // after this many gated deals, close with a portfolio review

const canvas = $("#screen");
let W = 0, H = 0, cell = 0, ox = 0, oy = 0;
function refit() {
  const d = fitCanvas(canvas); W = d.w; H = d.h;
  cell = Math.min((W - 150) / COLS, (H - 40) / ROWS);
  ox = 40; oy = H - 16 - ROWS * cell;     // board origin (top-left), leaving a left/bottom axis gutter
}
refit();
window.addEventListener("resize", refit);

const keys = new Keys();
let scene = "idle";        // idle | gate | placing | over
let grid, score, deals, junkCount, clears, piece, col, feedback;

function reset() {
  grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  score = 0; deals = 0; junkCount = 0; clears = 0; feedback = null; piece = null;
}

function spawn() {
  if (deals >= SOFT_CAP) return review();
  const t = TYPES[Math.floor(Math.random() * TYPES.length)];
  // ~58% of candidates genuinely fit; the rest are the temptations you should decline
  const betterOff = Math.random() < 0.62;
  const mustOwn = Math.random() < 0.66;
  piece = {
    ...t, betterOff, mustOwn,
    sector: SECTORS[Math.floor(Math.random() * SECTORS.length)],
  };
  col = Math.floor(COLS / 2);
  scene = "gate";
  syncButtons();
}

function colHeight(c) { let h = 0; for (let r = ROWS - 1; r >= 0; r--) if (grid[r][c]) { h = r + 1; break; } return h; }
function topHeight() { let m = 0; for (let c = 0; c < COLS; c++) m = Math.max(m, colHeight(c)); return m; }
function boardFull() { return grid[ROWS - 1].every((_, c) => colHeight(c) >= ROWS); }

/* ---- gate decision ---- */
function decide(accept) {
  if (scene !== "gate") return;
  deals++;
  const passes = piece.betterOff && piece.mustOwn;
  if (!accept) {                       // walk away
    if (!passes) { score += 6; feedback = mkFb("good", `Walked away — disciplined. ${reasonFail()} An ally or contract beats owning this.`); }
    else feedback = mkFb("flat", `Passed on a genuine fit (${piece.label}, ${piece.sector}). No harm — but that synergy went begging.`);
    scene = "transition"; syncButtons(); setTimeout(spawn, 0);
    return;
  }
  scene = "placing"; col = Math.floor(COLS / 2); syncButtons();
}

function reasonFail() {
  if (!piece.betterOff) return "No parenting advantage — the parent can't make it better off.";
  if (!piece.mustOwn) return "You don't need to own it.";
  return "";
}

/* ---- placement ---- */
function drop() {
  if (scene !== "placing") return;
  const h = colHeight(col);
  if (h >= ROWS) { feedback = mkFb("bad", "That column is full — pick another."); return; }
  const r = h;                          // lands on top of the stack in this column
  const adjacent = neighbourGood(r, col);
  let status, value, fb;
  if (!piece.betterOff) {
    status = "junk"; value = 0; junkCount++;
    fb = mkFb("bad", `${piece.label} (${piece.sector}) forced in — no parenting advantage. Junk: it can't clear and stacks you up.`);
  } else if (!piece.mustOwn) {
    status = "ally"; value = Math.round(BASE[piece.k] / 2); junkCount++;
    fb = mkFb("warn", `Owned what you could have allied. Half value, and it won't help a row clear — capital tied up.`);
  } else if (piece.k === "vi" && !adjacent) {
    status = "junk"; value = 0; junkCount++;
    fb = mkFb("bad", `Supplier with no link to your chain — rigidity, not synergy. Place VI next to a business you own.`);
  } else {
    status = "good"; value = BASE[piece.k];
    fb = mkFb("good", `${piece.label} (${piece.sector}) acquired — ${piece.role === "gen" ? "funds your stars" : piece.role === "vi" ? "strengthens your chain" : "growth bet, fund it"}. +${value} value.`);
  }
  grid[r][col] = { k: piece.k, role: piece.role, glyph: piece.glyph, color: piece.color, status };
  score += value;
  feedback = fb;
  beep({ freq: status === "good" ? 660 : 240, ms: 50, gain: 0.03 });

  resolveClears();
  if (boardFull() || topHeight() >= ROWS) return gameOver();
  scene = "transition"; syncButtons(); setTimeout(spawn, 0);
}

function neighbourGood(r, c) {
  const ns = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
  return ns.some(([rr, cc]) => rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && grid[rr][cc] && grid[rr][cc].status === "good");
}

function resolveClears() {
  for (let r = 0; r < ROWS; r++) {
    const row = grid[r];
    if (row.some((x) => !x)) continue;                       // not full
    const allGood = row.every((x) => x.status === "good");
    const gens = row.filter((x) => x.role === "gen" || x.role === "vi").length;
    const users = row.filter((x) => x.role === "user").length;
    if (allGood && gens >= 1 && users >= 1) {                 // balanced & fit ⇒ synergy clear
      grid.splice(r, 1);
      grid.push(Array(COLS).fill(null));
      clears++;
      score += 60;
      feedback = mkFb("good", "Balanced, parent-fit row cleared — cash cows funding stars. +60 synergy bonus!");
      beep({ freq: 880, ms: 120, gain: 0.05 });
      r--;                                                   // re-check this row index after collapse
    }
  }
}

function gameOver() {
  scene = "over";
  syncButtons();
  beep({ type: "sawtooth", freq: 90, ms: 460, gain: 0.06 });
}
function review() { scene = "over"; piece = null; syncButtons(); }

function mkFb(cls, text) { return { cls, text }; }

/* ---------------------------- render ---------------------------- */
function render() {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  rect(ctx, 0, 0, W, H, "--paper-3");
  if (scene === "idle") { text(ctx, "Press ▶ Start to open the deal flow.", W / 2, H / 2, { size: 15, color: "--muted", align: "center" }); return; }

  drawBoardFrame(ctx);
  // placed cells
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c]) drawCell(ctx, r, c, grid[r][c], 1);

  // placement preview
  if (scene === "placing") {
    const h = colHeight(col);
    if (h < ROWS) drawCell(ctx, h, col, { ...piece, status: "preview" }, 0.5);
    // column marker
    const x = ox + col * cell;
    rect(ctx, x, oy - 6, cell, 4, "--framework");
  }

  drawSidebar(ctx);
  if (scene === "gate") drawGateCard(ctx);

  if (loop.paused && (scene === "placing" || scene === "gate")) overlay(ctx, "PAUSED", "Press P to resume");
  if (scene === "over") drawReview(ctx);
}

function drawBoardFrame(ctx) {
  rect(ctx, ox - 2, oy - 2, COLS * cell + 4, ROWS * cell + 4, "--rule");
  rect(ctx, ox, oy, COLS * cell, ROWS * cell, "--paper-2");
  // grid lines
  ctx.strokeStyle = "rgba(21,25,30,0.06)"; ctx.lineWidth = 1;
  for (let c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(ox + c * cell, oy); ctx.lineTo(ox + c * cell, oy + ROWS * cell); ctx.stroke(); }
  for (let r = 0; r <= ROWS; r++) { ctx.beginPath(); ctx.moveTo(ox, oy + r * cell); ctx.lineTo(ox + COLS * cell, oy + r * cell); ctx.stroke(); }
  // axis labels (BCG framing)
  ctx.save(); ctx.translate(14, oy + ROWS * cell / 2); ctx.rotate(-Math.PI / 2);
  text(ctx, "MARKET GROWTH →", 0, 0, { size: 10, color: "--muted", align: "center", weight: "600" }); ctx.restore();
  text(ctx, "RELATIVE MARKET SHARE →", ox + COLS * cell / 2, oy + ROWS * cell + 12, { size: 10, color: "--muted", align: "center", weight: "600" });
}

function drawCell(ctx, r, c, d, alpha) {
  const x = ox + c * cell, y = oy + (ROWS - 1 - r) * cell;
  ctx.globalAlpha = alpha;
  if (d.status === "junk") {
    rect(ctx, x + 2, y + 2, cell - 4, cell - 4, "--rule");
    text(ctx, "✕", x + cell / 2, y + cell / 2 + 5, { size: cell * 0.5, color: "--muted", align: "center", weight: "700" });
  } else if (d.status === "ally") {
    ctx.globalAlpha = alpha * 0.5;
    rect(ctx, x + 2, y + 2, cell - 4, cell - 4, d.color);
    ctx.globalAlpha = alpha;
    text(ctx, d.glyph, x + cell / 2, y + cell / 2 + 6, { size: cell * 0.46, color: "--paper", align: "center", weight: "700" });
  } else {
    rect(ctx, x + 2, y + 2, cell - 4, cell - 4, d.color);
    text(ctx, d.glyph, x + cell / 2, y + cell / 2 + 6, { size: cell * 0.5, color: "--paper", align: "center", weight: "700" });
  }
  ctx.globalAlpha = 1;
}

function drawSidebar(ctx) {
  const sx = ox + COLS * cell + 18;
  text(ctx, `SCORE ${score}`, sx, oy + 14, { size: 15, color: "--ink", weight: "700" });
  text(ctx, `Deals ${deals}/${SOFT_CAP}`, sx, oy + 34, { size: 12, color: "--muted", weight: "600" });
  text(ctx, `Clears ${clears}  ·  Junk ${junkCount}`, sx, oy + 50, { size: 12, color: junkCount > 3 ? "--bad" : "--muted", weight: "600" });
  // overstretch meter
  text(ctx, "OVERSTRETCH", sx, oy + 74, { size: 10, color: "--muted", weight: "600" });
  const mh = ROWS * cell - 90, my = oy + 82;
  rect(ctx, sx, my, 16, mh, "--rule");
  const fillH = mh * (topHeight() / ROWS);
  rect(ctx, sx, my + mh - fillH, 16, fillH, topHeight() >= ROWS - 2 ? "--bad" : topHeight() >= ROWS - 4 ? "--warn" : "--good");
}

function drawGateCard(ctx) {
  const cw = Math.min(330, W - 40), ch = 150, cx = (W - cw) / 2, cy = 16;
  rect(ctx, cx, cy, cw, ch, "--paper-2");
  rect(ctx, cx, cy, cw, 4, piece.color);
  ctx.strokeStyle = "#15191e"; ctx.lineWidth = 1.5; ctx.strokeRect(cx, cy, cw, ch);
  text(ctx, "ACQUISITION GATE", cx + 12, cy + 20, { size: 11, color: "--muted", weight: "700" });
  text(ctx, `${piece.glyph} ${piece.label} — ${piece.sector}`, cx + 12, cy + 44, { size: 16, color: "--ink", weight: "700" });
  const tk = (ok, yes, no) => (ok ? "✓ " + yes : "✗ " + no);
  text(ctx, "Better-off test: " + tk(piece.betterOff, "parent adds value", "no parenting advantage"),
    cx + 12, cy + 72, { size: 12.5, color: piece.betterOff ? "--good" : "--bad", weight: "600" });
  text(ctx, "Ownership test: " + tk(piece.mustOwn, "must own it", "could ally/contract"),
    cx + 12, cy + 94, { size: 12.5, color: piece.mustOwn ? "--good" : "--bad", weight: "600" });
  if (piece.k === "vi") text(ctx, "VI: only adds value next to your chain", cx + 12, cy + 114, { size: 11, color: "--framework", weight: "600" });
  text(ctx, "Y acquire  ·  N walk away", cx + cw / 2, cy + ch - 10, { size: 12, color: "--ink", align: "center", weight: "700" });
}

function overlay(ctx, t, sub) {
  ctx.fillStyle = "rgba(20,25,30,0.55)"; ctx.fillRect(0, 0, W, H);
  text(ctx, t, W / 2, H / 2 - 6, { size: 26, color: "--paper", align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 22, { size: 13, color: "--paper", align: "center" });
}

function drawReview(ctx) {
  ctx.fillStyle = "rgba(20,25,30,0.76)"; ctx.fillRect(0, 0, W, H);
  const topped = topHeight() >= ROWS - 1 || boardFull();
  let verdict, vcol, sub;
  if (!topped && score >= 140 && junkCount <= 2) {
    verdict = "LEAN, PARENT-ADVANTAGED PORTFOLIO"; vcol = "--good";
    sub = "You acquired only what you could make better off and had to own — and balanced cows with stars.";
  } else if (topped && junkCount >= 4) {
    verdict = "CONGLOMERATE DISCOUNT"; vcol = "--bad";
    sub = "Growth-for-growth's-sake stacked unrelated, no-parenting junk you couldn't clear. Di-worse-ification.";
  } else {
    verdict = "MIXED PORTFOLIO"; vcol = "--warn";
    sub = "Some real fits, some forced bolt-ons. Walk away more; keep the portfolio balanced and coherent.";
  }
  text(ctx, topped ? "TOPPED OUT" : "PORTFOLIO REVIEW", W / 2, H / 2 - 56, { size: 24, color: "--paper", align: "center", weight: "800" });
  text(ctx, verdict, W / 2, H / 2 - 24, { size: 17, color: vcol, align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 2, { size: 12.5, color: "--paper", align: "center" });
  text(ctx, `Portfolio value ${score}  ·  ${clears} synergy clears  ·  ${junkCount} junk`, W / 2, H / 2 + 32, { size: 13, color: "--paper", align: "center", weight: "700" });
  text(ctx, "Press Start (or Enter) to run it again ▶", W / 2, H / 2 + 60, { size: 12, color: "--paper", align: "center" });
}

/* ------------------------- loop + controls ------------------------- */
const loop = new GameLoop({ update() {}, render });
loop.start();

const startBtn = $("#startBtn"), acquireBtn = $("#acquireBtn"), walkBtn = $("#walkBtn"), pauseBtn = $("#pauseBtn"), statusLine = $("#statusLine");

function syncButtons() {
  acquireBtn.disabled = scene !== "gate";
  walkBtn.disabled = scene !== "gate";
  pauseBtn.disabled = !(scene === "gate" || scene === "placing");
}

function start() { reset(); scene = "transition"; loop.paused = false; startBtn.textContent = "↻ Restart"; canvas.focus(); spawn(); }
function togglePause() { if (scene !== "gate" && scene !== "placing") return; loop.togglePause(); pauseBtn.textContent = loop.paused ? "▶ Resume" : "⏸ Pause"; }

startBtn.addEventListener("click", start);
acquireBtn.addEventListener("click", () => decide(true));
walkBtn.addEventListener("click", () => decide(false));
pauseBtn.addEventListener("click", togglePause);

window.addEventListener("keydown", (e) => {
  const k = (e.key || "").toLowerCase();
  if (scene === "gate") {
    if (k === "y") decide(true);
    else if (k === "n") decide(false);
  } else if (scene === "placing" && !loop.paused) {
    if (k === "arrowleft" || k === "a") { e.preventDefault(); col = Math.max(0, col - 1); }
    else if (k === "arrowright" || k === "d") { e.preventDefault(); col = Math.min(COLS - 1, col + 1); }
    else if (k === " " || k === "arrowdown") { e.preventDefault(); drop(); }
  }
  if (k === "p") togglePause();
  else if (k === "m") setMuted(false);
  else if (k === "enter" && (scene === "idle" || scene === "over")) start();
});

// status line mirrors the latest gate/placement feedback in its traffic-light colour
const fbObserver = () => {
  if (feedback) {
    statusLine.textContent = feedback.text;
    statusLine.style.color =
      feedback.cls === "good" ? "var(--good)" : feedback.cls === "bad" ? "var(--bad)" : feedback.cls === "warn" ? "var(--warn)" : "var(--muted)";
  }
  requestAnimationFrame(fbObserver);
};
requestAnimationFrame(fbObserver);

reset();
syncButtons();

// test seam (gated)
if (typeof location !== "undefined" && new URLSearchParams(location.search).has("test")) {
  window.__pt = {
    scene: () => scene, state: () => ({ score, deals, junkCount, clears, topH: topHeight() }),
    piece: () => piece, start,
    decide, place: (c) => { col = c; drop(); },
    heights: () => Array.from({ length: COLS }, (_, c) => colHeight(c)),
  };
}
