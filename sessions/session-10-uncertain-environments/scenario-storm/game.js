/* ☄️ Scenario Storm — Session 10, strategy in uncertain environments.

   Asteroids homage. There's no single best strategy: the right one depends on the
   environment's predictability × malleability. Diagnose the two gauges, pick a style
   (Classical / Adaptive / Visionary / Shaping / Renewal) — the style sets your ship's
   controls and how much damage shocks do (styleFit). Residual uncertainty sets shock
   density/visibility. Spend scenario-planning to see what's coming; stay agile because
   mid-storm the environment SHIFTS and a rigid player gets shattered.                   */

import { $, el } from "../../../assets/js/ui.js";
import { fitCanvas, GameLoop, Keys, text, beep, setMuted, isMuted, prefersReducedMotion } from "../../../assets/js/arcade.js";
import { mountHowTo } from "../../../assets/js/howto.js";

mountHowTo({
  type: "simulation",
  goal: "Match your strategy style to the environment — then survive the storm.",
  steps: [
    "Read the two gauges: how <strong>predictable</strong> and how <strong>malleable</strong> is this field?",
    "Pick the <strong>strategy style</strong> that fits the quadrant — each one flies completely differently.",
    "Fly with <span class='kbd'>←</span> <span class='kbd'>→</span> <span class='kbd'>↑</span>, fire with <span class='kbd'>Space</span>; press <span class='kbd'>E</span> to spend <strong>scenario planning</strong> and see incoming shock paths.",
    "Mid-storm the environment <strong>shifts</strong> — press <span class='kbd'>R</span> to re-diagnose and switch style before the mismatch kills you.",
  ],
  playingWell: "You switch styles when the field changes instead of holding your first plan — style-fit stays green while the storm gets worse.",
  idea: "<strong>The strategy palette (Reeves) + residual uncertainty</strong> — there is no single best strategy; the winning move is diagnosing the environment and matching your style to it, with scenario planning and agility to handle the shifts.",
});

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const TAU = Math.PI * 2;

// quadrant: where on predictability(x) × malleability(y) this style belongs
const STYLES = {
  classical: { name: "Classical", q: { p: 1, m: 0 }, blurb: "Predictable, fixed — plan & execute. Accurate, heavy, slow.",
    rot: 2.6, thrust: 95, fireCd: 0.26, bSpd: 430, bLife: 1.1, bR: 4, armor: 1.0, repulse: 0 },
  adaptive: { name: "Adaptive", q: { p: 0, m: 0 }, blurb: "Unpredictable, fixed — experiment & dodge. Nimble, short range.",
    rot: 4.6, thrust: 170, fireCd: 0.15, bSpd: 360, bLife: 0.62, bR: 3, armor: 1.0, repulse: 0 },
  visionary: { name: "Visionary", q: { p: 1, m: 1 }, blurb: "Predictable, shapeable — one big committed bet. Powerful, slow gun.",
    rot: 2.9, thrust: 115, fireCd: 0.55, bSpd: 500, bLife: 1.5, bR: 7, armor: 1.0, repulse: 0 },
  shaping: { name: "Shaping", q: { p: 0, m: 1 }, blurb: "Unpredictable, shapeable — orchestrate a field that bends shocks.",
    rot: 3.4, thrust: 125, fireCd: 0.30, bSpd: 380, bLife: 1.0, bR: 3, armor: 1.0, repulse: 1 },
  renewal: { name: "Renewal", q: { p: 0.5, m: 0.5 }, blurb: "Severe / constrained — shields up, conserve, then pivot.",
    rot: 2.4, thrust: 92, fireCd: 0.34, bSpd: 380, bLife: 1.0, bR: 4, armor: 0.5, repulse: 0, renewal: true },
};

const SURVIVE_T = 55;            // seconds to ride out the storm
const SHIFT_AT = 27;             // environment shift (agility test)
const REVEAL_COST = 30, REVEAL_T = 2.6, METER_REGEN = 14;
const REPULSE_R = 90, REPULSE_F = 60;

const canvas = $("#screen");
let W = 0, H = 0;
function refit() { const d = fitCanvas(canvas); W = d.w; H = d.h; }
refit();
window.addEventListener("resize", refit);

const keys = new Keys();
let styleKey = "adaptive";
let scene = "select";            // select | playing | won | over
let s = null;

function rnd(a, b) { return a + Math.random() * (b - a); }

function newEnv() {
  return { p: rnd(0.18, 0.82), m: rnd(0.18, 0.82), residual: 1 + Math.floor(Math.random() * 4), shifted: false };
}
let env = newEnv();

function styleFit(key, e) {
  const st = STYLES[key];
  if (st.renewal) return clamp(0.42 + 0.5 * ((e.residual - 1) / 3), 0, 1);   // Renewal fits severe fields
  const dist = Math.abs(e.p - st.q.p) + Math.abs(e.m - st.q.m);              // 0..2
  return clamp(1 - dist / 2, 0, 1);
}

function init() {
  s = {
    ship: { x: W / 2, y: H / 2, a: -Math.PI / 2, vx: 0, vy: 0, r: 12, iframe: 0 },
    bullets: [], rocks: [],
    hull: 100, score: 0, t: 0, fireCd: 0,
    meter: 100, reveal: 0, spawnIn: 1.2,
    nextSpawn: null, banner: null, flash: 0, shiftDone: false,
  };
  scheduleSpawn();
}

/* ----------------------------- spawning ----------------------------- */
function scheduleSpawn() {
  const edge = Math.floor(Math.random() * 4);
  let x, y;
  if (edge === 0) { x = rnd(0, W); y = -20; }
  else if (edge === 1) { x = W + 20; y = rnd(0, H); }
  else if (edge === 2) { x = rnd(0, W); y = H + 20; }
  else { x = -20; y = rnd(0, H); }
  const ang = Math.atan2(H / 2 - y, W / 2 - x) + rnd(-0.5, 0.5);
  const spd = rnd(36, 70) + env.residual * 6;
  s.nextSpawn = { x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd };
}
function doSpawn() {
  s.rocks.push({ ...s.nextSpawn, r: 30, size: 3, ambiguity: env.residual >= 4 && Math.random() < 0.4 });
  scheduleSpawn();
}

/* ----------------------------- update ----------------------------- */
function update(dt) {
  if (scene !== "playing") return;
  const st = STYLES[styleKey];
  const fit = styleFit(styleKey, env);

  // input
  if (keys.down("left")) s.ship.a -= st.rot * dt;
  if (keys.down("right")) s.ship.a += st.rot * dt;
  if (keys.down("up")) {
    s.ship.vx += Math.cos(s.ship.a) * st.thrust * dt;
    s.ship.vy += Math.sin(s.ship.a) * st.thrust * dt;
  }
  if (keys.down("space") && s.fireCd <= 0) fire(st);
  if (keys.pressed("e")) doReveal();
  if (s.fireCd > 0) s.fireCd -= dt;

  // ship physics (light space drag + wrap)
  s.ship.vx *= 0.992; s.ship.vy *= 0.992;
  s.ship.x = wrap(s.ship.x + s.ship.vx * dt, W); s.ship.y = wrap(s.ship.y + s.ship.vy * dt, H);
  if (s.ship.iframe > 0) s.ship.iframe -= dt;

  // shaping field deflects nearby shocks (scaled by fit)
  if (st.repulse) {
    for (const k of s.rocks) {
      const dx = k.x - s.ship.x, dy = k.y - s.ship.y, d = Math.hypot(dx, dy);
      if (d < REPULSE_R && d > 1) { const f = REPULSE_F * fit * dt / d; k.vx += dx * f; k.vy += dy * f; }
    }
  }

  // bullets
  for (const b of s.bullets) { b.x = wrap(b.x + b.vx * dt, W); b.y = wrap(b.y + b.vy * dt, H); b.life -= dt; }
  s.bullets = s.bullets.filter((b) => b.life > 0);

  // rocks
  for (const k of s.rocks) { k.x = wrap(k.x + k.vx * dt, W); k.y = wrap(k.y + k.vy * dt, H); }

  collide(st, fit);

  // spawn cadence (denser at higher residual, ramps over time)
  s.spawnIn -= dt;
  const interval = Math.max(0.55, (2.3 - 0.32 * env.residual) - s.t * 0.012);
  if (s.spawnIn <= 0 && s.rocks.length < 16) { doSpawn(); s.spawnIn = interval; }

  // meters + timers
  s.meter = Math.min(100, s.meter + METER_REGEN * dt);
  if (s.reveal > 0) s.reveal -= dt;
  s.t += dt;
  s.score += dt * (4 + 6 * fit);

  // mid-storm environment shift (agility test)
  if (!s.shiftDone && s.t >= SHIFT_AT) {
    s.shiftDone = true; env.shifted = true;
    env.p = clamp(1 - env.p + rnd(-0.12, 0.12), 0.12, 0.88);     // predictability flips
    env.m = clamp(env.m + rnd(-0.2, 0.2), 0.12, 0.88);
    setBanner("ENVIRONMENT SHIFTED — re-diagnose! (R to re-select)", 3.2);
    beep({ type: "sawtooth", freq: 180, ms: 260, gain: 0.05 });
  }

  if (s.hull <= 0) { scene = "over"; beep({ type: "sawtooth", freq: 90, ms: 480, gain: 0.06 }); }
  if (s.t >= SURVIVE_T) { scene = "won"; beep({ freq: 1000, ms: 300, gain: 0.05 }); }
  if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 2);
}

function wrap(v, max) { return v < 0 ? v + max : v >= max ? v - max : v; }

function fire(st) {
  s.fireCd = st.fireCd;
  s.bullets.push({ x: s.ship.x + Math.cos(s.ship.a) * 14, y: s.ship.y + Math.sin(s.ship.a) * 14,
    vx: Math.cos(s.ship.a) * st.bSpd + s.ship.vx, vy: Math.sin(s.ship.a) * st.bSpd + s.ship.vy,
    life: st.bLife, r: st.bR });
  beep({ type: "square", freq: 620, ms: 30, gain: 0.02 });
}

function doReveal() {
  if (s.meter < REVEAL_COST) return;
  s.meter -= REVEAL_COST; s.reveal = REVEAL_T;
  beep({ freq: 440, ms: 80, gain: 0.03 });
}

function collide(st, fit) {
  // bullets vs rocks
  for (const b of s.bullets) {
    for (let i = 0; i < s.rocks.length; i++) {
      const k = s.rocks[i];
      if (Math.hypot(b.x - k.x, b.y - k.y) < k.r + b.r) {
        b.life = 0;
        s.score += [0, 40, 30, 20][k.size] * (0.5 + 0.5 * fit);
        splitRock(k, i);
        beep({ freq: 240, ms: 30, gain: 0.025 });
        break;
      }
    }
  }
  // rocks vs ship
  if (s.ship.iframe <= 0) {
    for (const k of s.rocks) {
      if (Math.hypot(s.ship.x - k.x, s.ship.y - k.y) < k.r + s.ship.r) {
        const base = [0, 7, 13, 20][k.size];
        const dmg = base * (1.45 - 0.9 * fit) * st.armor;
        s.hull -= dmg; s.ship.iframe = 0.9;
        if (!prefersReducedMotion()) s.flash = 0.5;
        // knockback
        const a = Math.atan2(s.ship.y - k.y, s.ship.x - k.x);
        s.ship.vx += Math.cos(a) * 60; s.ship.vy += Math.sin(a) * 60;
        beep({ type: "sawtooth", freq: 130, ms: 180, gain: 0.05 });
        break;
      }
    }
  }
}

function splitRock(k, i) {
  s.rocks.splice(i, 1);
  if (k.size > 1) {
    for (let j = 0; j < 2; j++) {
      const a = Math.random() * TAU, spd = rnd(50, 90);
      s.rocks.push({ x: k.x, y: k.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: k.r * 0.58, size: k.size - 1, ambiguity: k.ambiguity });
    }
  }
}

function setBanner(t, secs = 2.4) { s.banner = { text: t, until: loop.time + secs }; }

/* ----------------------------- render ----------------------------- */
function render() {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  fillRect(ctx, 0, 0, W, H, "--paper-3");
  if (scene === "select") { drawSelect(ctx); return; }

  // residual fog: at high residual, dim faraway shocks
  const fog = env.residual >= 3 && !prefersReducedMotion();

  // scenario-reveal: predicted paths + next spawn marker
  if (s.reveal > 0) {
    ctx.strokeStyle = cssv("--good"); ctx.globalAlpha = 0.5; ctx.setLineDash([4, 4]);
    for (const k of s.rocks) { ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(k.x + k.vx * 1.2, k.y + k.vy * 1.2); ctx.stroke(); }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    if (s.nextSpawn) { ctx.fillStyle = cssv("--good"); ctx.globalAlpha = 0.6; ring(ctx, clamp(s.nextSpawn.x, 8, W - 8), clamp(s.nextSpawn.y, 8, H - 8), 10); ctx.globalAlpha = 1;
      text(ctx, "incoming", clamp(s.nextSpawn.x, 20, W - 20), clamp(s.nextSpawn.y, 22, H - 8) - 14, { size: 10, color: "--good", align: "center", weight: "600" }); }
  }

  // rocks
  for (const k of s.rocks) {
    let alpha = 1;
    if (fog) alpha = clamp(1.2 - Math.hypot(k.x - s.ship.x, k.y - s.ship.y) / (W * 0.45), 0.18, 1);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = cssv(k.ambiguity ? "--simulation" : "--ink"); ctx.lineWidth = k.ambiguity ? 2.4 : 1.6;
    ring(ctx, k.x, k.y, k.r, true);
    if (k.ambiguity) { text(ctx, "?", k.x, k.y + 5, { size: k.r * 0.7, color: "--simulation", align: "center", weight: "700" }); }
    ctx.globalAlpha = 1;
  }

  // ship
  drawShip(ctx);

  // shaping field
  if (STYLES[styleKey].repulse) { ctx.strokeStyle = cssv("--framework"); ctx.globalAlpha = 0.25; ring(ctx, s.ship.x, s.ship.y, REPULSE_R); ctx.globalAlpha = 1; }

  drawHud(ctx);
  if (s.banner && loop.time < s.banner.until) text(ctx, s.banner.text, W / 2, H - 10, { size: 14, color: env.shifted ? "--simulation" : "--ink", align: "center", weight: "700" });
  if (s.flash > 0 && !prefersReducedMotion()) { ctx.fillStyle = `rgba(178,58,46,${s.flash * 0.45})`; ctx.fillRect(0, 0, W, H); }

  if (loop.paused && scene === "playing") overlay(ctx, "PAUSED", "Press P to resume");
  if (scene === "won") endScreen(ctx, true);
  if (scene === "over") endScreen(ctx, false);
}

function drawShip(ctx) {
  const { x, y, a } = s.ship;
  if (s.ship.iframe > 0 && Math.floor(s.ship.iframe * 16) % 2 === 0 && !prefersReducedMotion()) return;  // blink
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = cssv("--simulation");
  ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, 9); ctx.lineTo(-5, 0); ctx.lineTo(-10, -9); ctx.closePath(); ctx.fill();
  if (keys.down("up")) { ctx.fillStyle = cssv("--warn"); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-15, 4); ctx.lineTo(-15, -4); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

function drawHud(ctx) {
  const fit = styleFit(styleKey, env);
  text(ctx, `SCORE ${Math.round(s.score)}`, 10, 18, { size: 13, color: "--ink", weight: "700" });
  text(ctx, `${STYLES[styleKey].name}  ·  fit ${(fit * 100).toFixed(0)}%`, W / 2, 18, { size: 13, color: fit >= 0.75 ? "--good" : fit >= 0.45 ? "--warn" : "--bad", align: "center", weight: "700" });
  text(ctx, `RESIDUAL L${env.residual}`, W - 10, 18, { size: 12, color: "--muted", align: "right", weight: "600" });
  // hull bar
  bar(ctx, 10, 26, 150, 9, s.hull / 100, s.hull > 50 ? "--good" : s.hull > 25 ? "--warn" : "--bad", "HULL");
  // survive timer
  bar(ctx, W / 2 - 75, 26, 150, 9, s.t / SURVIVE_T, "--ink", "RIDE OUT");
  // scenario meter
  bar(ctx, W - 160, 26, 150, 9, s.meter / 100, s.meter >= REVEAL_COST ? "--quiz" : "--rule", "SCENARIO (E)");
}
function bar(ctx, x, y, w, h, pct, color, label) {
  fillRect(ctx, x, y, w, h, "--rule"); fillRect(ctx, x, y, w * clamp(pct, 0, 1), h, color);
  text(ctx, label, x, y + h + 11, { size: 9.5, color: "--muted", weight: "600" });
}

function drawSelect(ctx) {
  // strategy palette 2×2 with the environment plotted
  const bx = W / 2 - 150, by = 26, bw = 300, bh = 200;
  ctx.strokeStyle = cssv("--ink"); ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, bw, bh);
  ctx.strokeStyle = cssv("--rule"); ctx.beginPath(); ctx.moveTo(bx + bw / 2, by); ctx.lineTo(bx + bw / 2, by + bh); ctx.moveTo(bx, by + bh / 2); ctx.lineTo(bx + bw, by + bh / 2); ctx.stroke();
  // quadrant labels (x = predictability low→high, y = malleability high→low)
  const qlabel = (key, label, fx, fy) => {
    const on = styleKey === key;
    text(ctx, label, bx + bw * fx, by + bh * fy, { size: 12, color: on ? "--simulation" : "--muted", align: "center", weight: on ? "800" : "600" });
  };
  qlabel("shaping", "SHAPING", 0.25, 0.30);     // low pred, high mall = top-left
  qlabel("visionary", "VISIONARY", 0.75, 0.30); // high pred, high mall = top-right
  qlabel("adaptive", "ADAPTIVE", 0.25, 0.74);   // low pred, low mall = bottom-left
  qlabel("classical", "CLASSICAL", 0.75, 0.74); // high pred, low mall = bottom-right
  qlabel("renewal", "RENEWAL", 0.5, 0.52);      // severe / centre
  // axes
  text(ctx, "PREDICTABILITY →", bx + bw / 2, by + bh + 16, { size: 10, color: "--muted", align: "center", weight: "600" });
  ctx.save(); ctx.translate(bx - 12, by + bh / 2); ctx.rotate(-Math.PI / 2); text(ctx, "MALLEABILITY →", 0, 0, { size: 10, color: "--muted", align: "center", weight: "600" }); ctx.restore();
  // env point: x=p, y=(1-m) since top is high mall
  const ex = bx + env.p * bw, ey = by + (1 - env.m) * bh;
  ctx.fillStyle = cssv("--quiz"); ring(ctx, ex, ey, 7); ctx.fill();
  ctx.fillStyle = cssv("--quiz"); ctx.beginPath(); ctx.arc(ex, ey, 4, 0, TAU); ctx.fill();
  text(ctx, "THIS ENVIRONMENT", ex, ey - 12, { size: 9.5, color: "--quiz", align: "center", weight: "700" });
  text(ctx, `Residual uncertainty: level ${env.residual} of 4${env.residual >= 4 ? " (true ambiguity / fog)" : ""}`, W / 2, by + bh + 38, { size: 12, color: "--ink", align: "center", weight: "600" });
  text(ctx, "Pick the style in the environment's quadrant, then Launch.", W / 2, by + bh + 58, { size: 12, color: "--muted", align: "center" });
}

function ring(ctx, x, y, r, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (stroke) ctx.stroke(); else ctx.fill();
}
function fillRect(ctx, x, y, w, h, color) { ctx.fillStyle = cssv(color); ctx.fillRect(x, y, w, h); }
function cssv(n) { if (n[0] === "-") return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888"; return n; }

function overlay(ctx, t, sub) {
  ctx.fillStyle = "rgba(20,25,30,0.55)"; ctx.fillRect(0, 0, W, H);
  text(ctx, t, W / 2, H / 2 - 6, { size: 26, color: "--paper", align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 22, { size: 13, color: "--paper", align: "center" });
}
function endScreen(ctx, won) {
  ctx.fillStyle = "rgba(20,25,30,0.76)"; ctx.fillRect(0, 0, W, H);
  const fit = styleFit(styleKey, env);
  let verdict, vcol, sub;
  if (won && fit >= 0.7) { verdict = `${STYLES[styleKey].name.toUpperCase()} IN THE RIGHT FIELD`; vcol = "--good"; sub = "You matched your style to the environment — and rode the shocks."; }
  else if (won) { verdict = "SURVIVED — BUT MISMATCHED"; vcol = "--warn"; sub = "You scraped through, but your style didn't fit. Diagnosing better would have been smoother."; }
  else if (fit < 0.45) { verdict = "SHATTERED ON CONTACT WITH UNCERTAINTY"; vcol = "--bad"; sub = "Wrong style for this field — the controls fought you. There is no one best strategy."; }
  else { verdict = "OVERWHELMED BY THE STORM"; vcol = "--bad"; sub = "A decent read, but the residual uncertainty caught up. Use scenario-reveal and stay agile."; }
  text(ctx, won ? "STORM RIDDEN" : "GAME OVER", W / 2, H / 2 - 54, { size: 26, color: "--paper", align: "center", weight: "800" });
  text(ctx, verdict, W / 2, H / 2 - 22, { size: 17, color: vcol, align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 4, { size: 12.5, color: "--paper", align: "center" });
  text(ctx, `Survival score ${Math.round(s.score)}  ·  final style-fit ${(fit * 100).toFixed(0)}%`, W / 2, H / 2 + 34, { size: 13, color: "--paper", align: "center", weight: "700" });
  text(ctx, "Press Start (or Enter) to face a new environment ▶", W / 2, H / 2 + 62, { size: 12, color: "--paper", align: "center" });
}

/* ------------------------- loop + controls ------------------------- */
const loop = new GameLoop({ update, render });
loop.start();

const startBtn = $("#startBtn"), pauseBtn = $("#pauseBtn"), muteBtn = $("#muteBtn"), statusLine = $("#statusLine");

function buildStyles() {
  const wrap = $("#styles"); wrap.innerHTML = "";
  Object.entries(STYLES).forEach(([k, v]) => {
    wrap.appendChild(el("button", { class: "style" + (k === styleKey ? " sel" : ""), onclick: () => pickStyle(k) },
      [el("b", {}, [v.name]), el("span", {}, [v.blurb])]));
  });
}
function syncStyles() { [...$("#styles").children].forEach((b, i) => b.classList.toggle("sel", Object.keys(STYLES)[i] === styleKey)); }
function pickStyle(k) {
  styleKey = k; syncStyles();
  if (scene === "playing") { s.hull = Math.max(1, s.hull - 8); setBanner(`Re-diagnosed → ${STYLES[k].name} (re-org cost −8 hull)`, 2.2); }
}

function start() {
  if (scene !== "playing") { env = newEnv(); }     // fresh environment each run (keep on re-diagnose)
  init(); scene = "playing"; loop.paused = false;
  pauseBtn.disabled = false; startBtn.textContent = "↻ Restart";
  statusLine.textContent = "Fly the storm — rotate, thrust, fire; E to see what's coming.";
  buildStyles();                                   // refresh (env changed)
  canvas.focus();
}
function togglePause() { if (scene !== "playing") return; loop.togglePause(); pauseBtn.textContent = loop.paused ? "▶ Resume" : "⏸ Pause"; }
function syncMute() { muteBtn.textContent = isMuted() ? "🔇 Sound off" : "🔊 Sound on"; }

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", togglePause);
muteBtn.addEventListener("click", () => { setMuted(!isMuted()); syncMute(); });
window.addEventListener("keydown", (e) => {
  const k = (e.key || "").toLowerCase();
  if (k === "p") togglePause();
  else if (k === "m") { setMuted(!isMuted()); syncMute(); }
  else if (k === "r" && scene === "playing") { /* handled by clicking a style; R focuses the picker */ $("#styles").scrollIntoView({ block: "nearest" }); }
  else if (k === "enter" && scene !== "playing") { e.preventDefault(); start(); }
});
syncMute();
buildStyles();

// test seam (gated)
if (typeof location !== "undefined" && new URLSearchParams(location.search).has("test")) {
  window.__ss = {
    scene: () => scene, env: () => env, fit: () => styleFit(styleKey, env),
    state: () => ({ hull: s && s.hull, score: s && Math.round(s.score), t: s && +s.t.toFixed(1) }),
    setStyle: (k) => pickStyle(k), start,
    press: (k) => window.dispatchEvent(new KeyboardEvent("keydown", { key: k })),
    hold: (k, down) => window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { key: k })),
  };
}
