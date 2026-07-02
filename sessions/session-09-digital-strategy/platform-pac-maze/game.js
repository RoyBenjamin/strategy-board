/* 🟡 Platform Pac-Maze — Session 9, digital strategy.

   Eat user/data nodes to grow a connected network (increasing returns): each node
   raises your multiplier; let the chain break and it resets (value migrates away).
   The outer ring is the value-CAPTURE zone — nodes there bank node × multiplier;
   the interior only CREATES network. Ghosts are disruptors (scatter/chase). Power
   pellets are platform pivots: eat one and you can envelop a disruptor. Tip the board
   to critical mass before they erode you. Real-time, with a grid-step fallback.        */

import { $, el } from "../../../assets/js/ui.js";
import { fitCanvas, GameLoop, Keys, rect, text, beep, setMuted, isMuted, prefersReducedMotion } from "../../../assets/js/arcade.js";
import { mountHowTo } from "../../../assets/js/howto.js";

mountHowTo({
  type: "simulation",
  goal: "Reach critical mass before the disruptors erode your network.",
  steps: [
    "Move with <span class='kbd'>←</span><span class='kbd'>→</span><span class='kbd'>↑</span><span class='kbd'>↓</span> — every dot you eat is a user joining your platform.",
    "<strong>Unbroken runs grow your multiplier</strong> (network effects); pause too long and the chain breaks — the multiplier resets.",
    "You only <strong>bank</strong> value in the green <strong>capture ring</strong> (dot × multiplier); the interior just grows the network.",
    "Power pellets are <strong>pivots</strong> (open API / envelop) — time one to eat a disruptor that's closing in.",
  ],
  playingWell: "You plan connected routes and cash the multiplier in the ring near its peak — instead of hoarding an unbanked network a ghost can erase.",
  idea: "<strong>Network effects & value capture</strong> — digital value compounds with connection (increasing returns), but <em>creating</em> value isn't <em>capturing</em> it: position decides who banks what the network built.",
});

const MW = 19, MH = 13;
const NODE = 10;
const MULT_STEP = 0.12, MULT_MAX = 5, CHAIN_MS = 1.3;     // chain breaks if no node eaten for 1.3s
const FRIGHT_T = 6.0, GHOST_HOME_T = 3.0;
const SPEED = 5.0, GHOST_SPEED = 4.3;                      // cells / second (real-time)
const SCATTER_T = 7, CHASE_T = 18;

// '#' wall · '.' node · 'o' power pellet · ' ' empty · 'P' player · 'G' ghost
// (built programmatically as a lattice so it's always connected and navigable)
let wall, node, power, capture;     // 2D boolean grids
function buildMaze() {
  wall = grid(() => false); node = grid(() => false); power = grid(() => false); capture = grid(() => false);
  for (let r = 0; r < MH; r++) for (let c = 0; c < MW; c++) {
    const border = r === 0 || c === 0 || r === MH - 1 || c === MW - 1;
    const pillar = r % 2 === 0 && c % 2 === 0;             // interior pillars
    if (border || pillar) { wall[r][c] = true; continue; }
    node[r][c] = true;
    if (r === 1 || r === MH - 2 || c === 1 || c === MW - 2) capture[r][c] = true;  // outer ring = capture
  }
  // power pellets at the inner corners (on the capture ring)
  [[1, 1], [1, MW - 2], [MH - 2, 1], [MH - 2, MW - 2]].forEach(([r, c]) => { power[r][c] = true; node[r][c] = false; });
  clearCell(11, 9);                                        // player start
  [[5, 9], [7, 9], [5, 7], [5, 11]].forEach(([r, c]) => clearCell(r, c));   // ghost house area
}
function grid(f) { return Array.from({ length: MH }, () => Array.from({ length: MW }, f)); }
function clearCell(r, c) { node[r][c] = false; power[r][c] = false; }
function isWall(c, r) { return r < 0 || c < 0 || r >= MH || c >= MW || wall[r][c]; }

/* ----------------------------- state ----------------------------- */
const canvas = $("#screen");
let W = 0, H = 0, tile = 0, ox = 0, oy = 0;
function refit() {
  const d = fitCanvas(canvas); W = d.w; H = d.h;
  tile = Math.min(W / MW, H / MH);
  ox = (W - tile * MW) / 2; oy = (H - tile * MH) / 2;
}
refit();
window.addEventListener("resize", refit);

const keys = new Keys();
let gridStep = false;
let scene = "idle";        // idle | playing | won | over
let s = null;

const DIRS = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, up: { x: 0, y: -1 }, down: { x: 0, y: 1 } };

function mkEntity(c, r, color, corner) {
  return { c, r, to: null, t: 0, dir: { x: 0, y: 0 }, color, corner, frightened: 0, home: 0, startC: c, startR: r };
}

function init() {
  buildMaze();
  s = {
    player: { c: 9, r: 11, to: null, t: 0, dir: { x: 0, y: 0 }, nextDir: null },
    ghosts: [
      mkEntity(9, 5, "--simulation", { c: MW - 2, r: 1 }),     // entrant platform → scatters top-right
      mkEntity(7, 7, "--quiz", { c: 1, r: MH - 2 }),           // incumbent fighting back → bottom-left
    ],
    mult: 1, sinceEat: 0,
    score: 0, lives: 3,
    totalNodes: countNodes(), eaten: 0,
    modeTimer: 0, mode: "scatter",
    criticalHit: false, banner: null, flash: 0,
  };
}
function countNodes() { let n = 0; for (let r = 0; r < MH; r++) for (let c = 0; c < MW; c++) if (node[r][c] || power[r][c]) n++; return n; }

function setBanner(t, secs = 2) { s.banner = { text: t, until: loop.time + secs }; }

/* --------------------------- movement --------------------------- */
function neighbours(c, r) {
  return [DIRS.left, DIRS.right, DIRS.up, DIRS.down].map((d) => ({ d, c: c + d.x, r: r + d.y })).filter((n) => !isWall(n.c, n.r));
}

// pick a ghost's next direction at a decision cell
function ghostDir(g) {
  const opts = neighbours(g.c, g.r).filter((n) => !(n.d.x === -g.dir.x && n.d.y === -g.dir.y));  // no reverse
  const choices = opts.length ? opts : neighbours(g.c, g.r);
  if (g.frightened > 0) return choices[Math.floor(Math.random() * choices.length)].d;
  const target = s.mode === "scatter" ? g.corner : { c: s.player.c, r: s.player.r };
  let best = choices[0], bd = Infinity;
  for (const o of choices) { const dist = (o.c - target.c) ** 2 + (o.r - target.r) ** 2; if (dist < bd) { bd = dist; best = o; } }
  return best.d;
}

function stepEntityRealtime(e, speed, dt, isPlayer) {
  if (!e.to) chooseNext(e, isPlayer);
  if (!e.to) return;                       // stopped (no valid dir)
  e.t += speed * dt;
  if (e.t >= 1) { e.c = e.to.c; e.r = e.to.r; e.to = null; e.t = 0; onArrive(e, isPlayer); }
}
function chooseNext(e, isPlayer) {
  let dir = null;
  if (isPlayer) {
    if (e.nextDir && !isWall(e.c + e.nextDir.x, e.r + e.nextDir.y)) { dir = e.nextDir; e.dir = dir; }
    else if (e.dir && (e.dir.x || e.dir.y) && !isWall(e.c + e.dir.x, e.r + e.dir.y)) dir = e.dir;
  } else {
    dir = ghostDir(e); e.dir = dir;
  }
  if (dir && !isWall(e.c + dir.x, e.r + dir.y)) { e.to = { c: e.c + dir.x, r: e.r + dir.y }; e.t = 0; }
}
function onArrive(e, isPlayer) {
  if (isPlayer) eatAt(e.c, e.r);
}

// one discrete cell-step for grid-step mode
function stepGrid(dir) {
  const p = s.player;
  if (dir && !isWall(p.c + dir.x, p.r + dir.y)) { p.c += dir.x; p.r += dir.y; p.dir = dir; eatAt(p.c, p.r); }
  for (const g of s.ghosts) {
    if (g.home > 0) { g.home = Math.max(0, g.home - 1); continue; }
    const d = ghostDir(g); g.dir = d;
    if (!isWall(g.c + d.x, g.r + d.y)) { g.c += d.x; g.r += d.y; }
    if (g.frightened > 0) g.frightened = Math.max(0, g.frightened - 1);
  }
  // grid-step advances the chain timer by a notional tick
  s.sinceEat += 0.35;
  if (s.sinceEat > CHAIN_MS && s.mult > 1) { s.mult = 1; setBanner("Chain broke — value migrated away"); }
  advanceMode(0.35);
  checkCollisions();
  checkWin();
}

/* ---------------------------- eating ---------------------------- */
function eatAt(c, r) {
  if (power[r][c]) {
    power[r][c] = false; s.eaten++;
    s.ghosts.forEach((g) => { if (g.home <= 0) g.frightened = gridStep ? 14 : FRIGHT_T; });
    s.score += 5;
    setBanner("PIVOT! Disruptors vulnerable — envelop them");
    beep({ freq: 300, ms: 160, gain: 0.05 });
    s.sinceEat = 0;
    return;
  }
  if (node[r][c]) {
    node[r][c] = false; s.eaten++;
    s.mult = Math.min(MULT_MAX, s.mult + MULT_STEP);
    s.sinceEat = 0;
    const gain = capture[r][c] ? Math.round(NODE * s.mult) : Math.round(NODE * 0.25);
    s.score += gain;
    beep({ freq: capture[r][c] ? 720 : 440, ms: 24, gain: 0.02 });
    if (!s.criticalHit && s.eaten / s.totalNodes >= 0.8) {
      s.criticalHit = true;
      const bonus = Math.round(200 * s.mult);
      s.score += bonus;
      setBanner(`CRITICAL MASS — winner-take-most! +${bonus}`, 2.6);
      beep({ freq: 980, ms: 220, gain: 0.05 });
    }
  }
}

function advanceMode(dt) {
  s.modeTimer += dt;
  if (s.mode === "scatter" && s.modeTimer >= SCATTER_T) { s.mode = "chase"; s.modeTimer = 0; }
  else if (s.mode === "chase" && s.modeTimer >= CHASE_T) { s.mode = "scatter"; s.modeTimer = 0; }
}

function checkCollisions() {
  const pp = posOf(s.player);
  for (const g of s.ghosts) {
    if (g.home > 0) continue;
    const gp = posOf(g);
    if (Math.hypot(pp.x - gp.x, pp.y - gp.y) < 0.6) {
      if (g.frightened > 0) {
        s.score += 100; g.frightened = 0; g.home = gridStep ? 8 : GHOST_HOME_T;
        g.c = g.startC; g.r = g.startR; g.to = null; g.t = 0;
        setBanner("Disruptor enveloped! +100");
        beep({ freq: 880, ms: 140, gain: 0.05 });
      } else {
        loseLife();
        return;
      }
    }
  }
}

function loseLife() {
  s.lives--;
  s.mult = 1;
  if (!prefersReducedMotion()) s.flash = 0.5;
  beep({ type: "sawtooth", freq: 130, ms: 240, gain: 0.05 });
  if (s.lives <= 0) { scene = "over"; beep({ type: "sawtooth", freq: 90, ms: 480, gain: 0.06 }); return; }
  // reset positions
  s.player.c = 9; s.player.r = 11; s.player.to = null; s.player.t = 0; s.player.dir = { x: 0, y: 0 }; s.player.nextDir = null;
  s.ghosts.forEach((g) => { g.c = g.startC; g.r = g.startR; g.to = null; g.t = 0; g.dir = { x: 0, y: 0 }; g.frightened = 0; });
  setBanner("Disruptor hit — network reset");
}

function checkWin() { if (s.eaten >= s.totalNodes) { scene = "won"; beep({ freq: 1000, ms: 300, gain: 0.05 }); } }

/* ---------------------------- update --------------------------- */
function update(dt) {
  if (scene !== "playing") return;

  // buffer player input
  if (keys.pressed("left")) bufferDir(DIRS.left);
  if (keys.pressed("right")) bufferDir(DIRS.right);
  if (keys.pressed("up")) bufferDir(DIRS.up);
  if (keys.pressed("down")) bufferDir(DIRS.down);

  if (gridStep) { if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 2); return; }  // grid-step advances on keypress only

  // real-time motion
  stepEntityRealtime(s.player, SPEED, dt, true);
  for (const g of s.ghosts) {
    if (g.home > 0) { g.home -= dt; continue; }
    stepEntityRealtime(g, g.frightened > 0 ? GHOST_SPEED * 0.6 : GHOST_SPEED, dt, false);
    if (g.frightened > 0) g.frightened -= dt;
  }
  // chain decay
  s.sinceEat += dt;
  if (s.sinceEat > CHAIN_MS && s.mult > 1) { s.mult = 1; setBanner("Chain broke — value migrated away"); }
  advanceMode(dt);
  checkCollisions();
  checkWin();
  if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 2);
}

function bufferDir(d) {
  if (gridStep) { stepGrid(d); return; }
  s.player.nextDir = d;
  // allow instant reversal even mid-corridor: swap the from/to ends of the current hop
  if (s.player.to && d.x === -s.player.dir.x && d.y === -s.player.dir.y) {
    const from = { c: s.player.c, r: s.player.r };
    s.player.c = s.player.to.c; s.player.r = s.player.to.r;
    s.player.to = from; s.player.t = 1 - s.player.t; s.player.dir = d;
  }
}

/* ---------------------------- render --------------------------- */
function render() {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  rect(ctx, 0, 0, W, H, "--paper-3");
  if (scene === "idle") { text(ctx, "Press ▶ Start to launch the platform.", W / 2, H / 2, { size: 15, color: "--muted", align: "center" }); return; }

  // maze
  for (let r = 0; r < MH; r++) for (let c = 0; c < MW; c++) {
    const x = ox + c * tile, y = oy + r * tile;
    if (wall[r][c]) { rect(ctx, x + 1, y + 1, tile - 2, tile - 2, "--rule"); continue; }
    if (capture[r][c] || (power[r][c] && (r === 1 || r === MH - 2 || c === 1 || c === MW - 2)))
      rect(ctx, x, y, tile, tile, "rgba(14,107,87,0.10)");
    if (node[r][c]) {
      const cap = capture[r][c];
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(cap ? "--good" : "--ink").trim();
      ctx.globalAlpha = cap ? 0.85 : 0.4;
      ctx.beginPath(); ctx.arc(x + tile / 2, y + tile / 2, tile * (cap ? 0.16 : 0.1), 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (power[r][c]) { ctx.fillStyle = cssv("--warn"); ctx.beginPath(); ctx.arc(x + tile / 2, y + tile / 2, tile * 0.3, 0, Math.PI * 2); ctx.fill(); }
  }

  // entities
  drawActor(ctx, s.player, "--warn", true);
  for (const g of s.ghosts) drawActor(ctx, g, g.frightened > 0 ? "--muted" : g.color, false);

  drawHud(ctx);
  if (s.banner && loop.time < s.banner.until) text(ctx, s.banner.text, W / 2, oy + MH * tile - 6, { size: 13, color: "--ink", align: "center", weight: "700" });
  if (s.flash > 0 && !prefersReducedMotion()) { ctx.fillStyle = `rgba(178,58,46,${s.flash * 0.5})`; ctx.fillRect(0, 0, W, H); }

  if (loop.paused && scene === "playing") overlay(ctx, "PAUSED", "Press P to resume");
  if (scene === "won") endScreen(ctx, true);
  if (scene === "over") endScreen(ctx, false);
}

function posOf(e) {
  if (e.to) return { x: e.c + (e.to.c - e.c) * e.t, y: e.r + (e.to.r - e.r) * e.t };
  return { x: e.c, y: e.r };
}
function drawActor(ctx, e, color, isPlayer) {
  const p = posOf(e);
  const cx = ox + (p.x + 0.5) * tile, cy = oy + (p.y + 0.5) * tile, rad = tile * 0.38;
  ctx.fillStyle = cssv(color);
  if (isPlayer) {
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0.2 * Math.PI, 1.8 * Math.PI); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(cx, cy, rad, Math.PI, 0); ctx.lineTo(cx + rad, cy + rad); ctx.lineTo(cx - rad, cy + rad); ctx.closePath(); ctx.fill();
    ctx.fillStyle = cssv("--paper"); ctx.beginPath(); ctx.arc(cx - rad * 0.35, cy - rad * 0.1, rad * 0.18, 0, 7); ctx.arc(cx + rad * 0.35, cy - rad * 0.1, rad * 0.18, 0, 7); ctx.fill();
  }
}

function drawHud(ctx) {
  rect(ctx, 0, 0, W, oy, "--paper-3");
  text(ctx, `SCORE ${s.score}`, ox + 2, 16, { size: 14, color: "--ink", weight: "700" });
  text(ctx, `NETWORK ×${s.mult.toFixed(1)}`, W / 2, 16, { size: 14, color: s.mult >= 3 ? "--good" : s.mult >= 1.6 ? "--warn" : "--muted", align: "center", weight: "700" });
  text(ctx, "♥".repeat(Math.max(0, s.lives)), ox + MW * tile - 2, 16, { size: 13, color: "--bad", align: "right", weight: "700" });
  // critical-mass progress
  const pct = s.eaten / s.totalNodes;
  rect(ctx, ox + 2, oy - 6, MW * tile - 4, 3, "--rule");
  rect(ctx, ox + 2, oy - 6, (MW * tile - 4) * pct, 3, pct >= 0.8 ? "--good" : "--ink");
}

function cssv(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888"; }

function overlay(ctx, t, sub) {
  ctx.fillStyle = "rgba(20,25,30,0.55)"; ctx.fillRect(0, 0, W, H);
  text(ctx, t, W / 2, H / 2 - 6, { size: 26, color: "--paper", align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 22, { size: 13, color: "--paper", align: "center" });
}
function endScreen(ctx, won) {
  ctx.fillStyle = "rgba(20,25,30,0.76)"; ctx.fillRect(0, 0, W, H);
  let verdict, vcol, sub;
  if (won) {
    verdict = "NETWORK EFFECTS LOCKED IN"; vcol = "--good";
    sub = "You hit critical mass and captured the value — winner-take-most, the Just Eat / Takeaway logic.";
  } else {
    verdict = "DISRUPTOR CAPTURED IT"; vcol = "--bad";
    sub = "You created value but a disruptor took it before you reached critical mass. Capture, don't just create.";
  }
  text(ctx, won ? "CRITICAL MASS" : "GAME OVER", W / 2, H / 2 - 54, { size: 26, color: "--paper", align: "center", weight: "800" });
  text(ctx, verdict, W / 2, H / 2 - 22, { size: 18, color: vcol, align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 4, { size: 12.5, color: "--paper", align: "center" });
  text(ctx, `Value captured ${s.score}  ·  network peak ×${s.mult.toFixed(1)}`, W / 2, H / 2 + 34, { size: 13, color: "--paper", align: "center", weight: "700" });
  text(ctx, "Press Start (or Enter) to play again ▶", W / 2, H / 2 + 62, { size: 12, color: "--paper", align: "center" });
}

/* ------------------------- loop + controls ------------------------- */
const loop = new GameLoop({ update, render });
loop.start();

const startBtn = $("#startBtn"), pauseBtn = $("#pauseBtn"), muteBtn = $("#muteBtn"), gsBox = $("#gridStep"), statusLine = $("#statusLine");
if (prefersReducedMotion()) { gridStep = true; gsBox.checked = true; }
gsBox.addEventListener("change", () => { gridStep = gsBox.checked; });

function start() { init(); scene = "playing"; loop.paused = false; pauseBtn.disabled = false; startBtn.textContent = "↻ Restart"; statusLine.textContent = gridStep ? "Grid-step: one move per keypress." : "Eat connected nodes; cash them on the green ring."; canvas.focus(); }
function togglePause() { if (scene !== "playing") return; loop.togglePause(); pauseBtn.textContent = loop.paused ? "▶ Resume" : "⏸ Pause"; }
function syncMute() { muteBtn.textContent = isMuted() ? "🔇 Sound off" : "🔊 Sound on"; }

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", togglePause);
muteBtn.addEventListener("click", () => { setMuted(!isMuted()); syncMute(); });
window.addEventListener("keydown", (e) => {
  const k = (e.key || "").toLowerCase();
  if (k === "p") togglePause();
  else if (k === "m") { setMuted(!isMuted()); syncMute(); }
  else if (k === "enter" && scene !== "playing") { e.preventDefault(); start(); }
});
syncMute();

// test seam (gated)
if (typeof location !== "undefined" && new URLSearchParams(location.search).has("test")) {
  window.__pm = {
    scene: () => scene, state: () => ({ score: s.score, mult: s.mult, lives: s.lives, eaten: s.eaten, total: s.totalNodes }),
    start, setGridStep: (v) => { gridStep = v; gsBox.checked = v; },
    player: () => ({ c: s.player.c, r: s.player.r }),
    nodesLeft: () => { const out = []; for (let r = 0; r < MH; r++) for (let c = 0; c < MW; c++) if (node[r][c] || power[r][c]) out.push([c, r]); return out; },
    isWall: (c, r) => isWall(c, r),
    step: (k) => window.dispatchEvent(new KeyboardEvent("keydown", { key: k })),
  };
}
