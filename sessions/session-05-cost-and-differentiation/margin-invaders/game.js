/* 👾 Margin Invaders — Session 5, cost leadership vs differentiation.

   The value stick made playable. Your shield is the wedge gap = WTP − Cost.
   Two weapons each widen the gap a different way and one-shot a different
   entrant; firing both in quick succession overheats you into the
   "stuck in the middle" trap. Commit to a lane, hold the gap, survive the waves.

   Model (deterministic-ish; randomness only in wave composition):
     gap = WTP − Cost            shield AND life total; gap ≤ 0 ⇒ game over
     COST weapon  →  Cost−, WTP− (you look generic): 1-shots low-cost, 3-shots premium
     DIFF weapon  →  WTP+, Cost+ (premium creep):    1-shots premium,  3-shots low-cost
     lane (−1..+1) = smoothed identity from your weapon mix; |lane| = commitment
     multiplier = 1.0 straddling … 1.5 fully committed (collapses to 1 when overheated)
     switching weapons builds heat; max heat ⇒ STUCK IN THE MIDDLE (no fire, gap drains)
     clear a wave with a coherent position ⇒ "customers retained" gap bonus           */

import { $, el } from "../../../assets/js/ui.js";
import {
  fitCanvas, GameLoop, Keys, rect, text, sprite, scanlines, aabb,
  beep, setMuted, isMuted, prefersReducedMotion,
} from "../../../assets/js/arcade.js";
import { mountHowTo } from "../../../assets/js/howto.js";

mountHowTo({
  type: "simulation",
  goal: "Survive the entrant waves by defending your WTP − Cost gap.",
  steps: [
    "Move with <span class='kbd'>←</span> <span class='kbd'>→</span>, fire with <span class='kbd'>Space</span>.",
    "<span class='kbd'>Z</span> = cost-cut shots (beat 🟢 low-cost entrants) · <span class='kbd'>X</span> = differentiation shots (beat 🔵 premium imitators).",
    "Your <strong>gap bar is your shield and your life</strong> — entrants that get through shrink it.",
    "Commit to <strong>one weapon</strong>: switching builds heat, and overheating = <em>stuck in the middle</em> (no fire, gap drains).",
  ],
  playingWell: "You pick a lane early and hold it — the ×1.5 commitment multiplier stays lit and the matching waves feel easy.",
  idea: "The <strong>value stick + Porter's generic strategies</strong> — advantage is the size of the WTP−Cost wedge, and you widen it with <em>one</em> engine (cost leadership or differentiation), because straddling collapses it.",
});

/* ----------------------------- tunables ----------------------------- */
const START_WTP = 120, START_COST = 70;            // gap 50 to open
const WTP_MIN = 95, WTP_MAX = 160;
const COST_MIN = 35, COST_MAX = 100;
const GAP_MAX = 95;

const COST_SHOT = { dCost: -0.5, dWTP: -0.2 };     // cost-cut: cheaper, but more generic
const DIFF_SHOT = { dWTP: 0.5, dCost: 0.2 };       // differentiate: pricier WTP, pricier base
const LANE_PULL = 0.085;                            // how fast each shot moves your identity

const FIRE_CD = 0.16;                               // seconds between shots
const SWITCH_HEAT = 40;                             // heat added each time you change weapon (≈3 flips ⇒ overheat)
const HEAT_MAX = 100;
const HEAT_DECAY = 22;                              // heat bled per second while committed
const OVERHEAT_TIME = 2.0;                          // seconds locked out when stuck in the middle
const OVERHEAT_DRAIN = 9;                           // gap lost per second while overheated

// Matched weapon one-shots its target; the wrong weapon needs 2 hits. (SPEC says 3;
// tuned to 2 for arcade pace — the asymmetry and the "commit to a lane" lesson hold.)
const INV_HP = 2, MATCH_DMG = 2, MISS_DMG = 1;
const KILL_MATCH = 100, KILL_MISS = 40;
const DMG_LOWCOST = 6, DMG_PREMIUM = 9, DMG_BOSS = 26;

const PLAYER_SPEED = 240;                           // px/s
const BULLET_SPEED = 480;

// Wave director: mix = P(invader is low-cost). Each wave leans toward one type so a
// committed lane has a clear majority; the last wave is a boss (JetSMART, low-cost).
const WAVES = [
  { cols: 6, rows: 2, mix: 0.65, speed: 18, drop: 16, label: "Mixed entrants probe the market" },
  { cols: 6, rows: 3, mix: 0.5,  speed: 22, drop: 17, label: "More entrants — and faster" },
  { cols: 7, rows: 3, mix: 0.85, speed: 26, drop: 18, label: "JetSMART blitz — ultra-low-cost wave" },
  { cols: 7, rows: 3, mix: 0.2,  speed: 28, drop: 18, label: "Premium imitators flood in" },
  { boss: true,                  speed: 30, drop: 14, label: "BOSS — JetSMART, the focused low-cost entrant" },
];

/* layout reserved areas (CSS px) */
const HUD_H = 56;
const STICK_W = 76;
const STICK_VMIN = 30, STICK_VMAX = 170;

/* ------------------------- pixel-art sprites ------------------------ */
const INV_LOW = [            // low-cost "crab" — me-too entrant
  [0,1,0,0,0,0,1,0],
  [0,0,1,0,0,1,0,0],
  [0,1,1,1,1,1,1,0],
  [1,1,0,1,1,0,1,1],
  [1,1,1,1,1,1,1,1],
  [0,1,0,0,0,0,1,0],
  [1,0,0,0,0,0,0,1],
];
const INV_PREM = [           // premium "squid" — upmarket imitator
  [0,0,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,0],
  [1,1,0,1,1,0,1,1],
  [1,1,1,1,1,1,1,1],
  [0,1,0,1,1,0,1,0],
  [1,0,1,0,0,1,0,1],
  [0,1,0,0,0,0,1,0],
];
const SHIP = [               // the incumbent
  [0,0,0,1,1,0,0,0],
  [0,0,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,0],
  [1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1],
  [1,0,1,0,0,1,0,1],
];

const COL_LOW = "--good";    // green = the cost world
const COL_PREM = "--quiz";   // blue  = the differentiation world
const COL_INK = "--ink";

/* ------------------------------ state ------------------------------ */
const canvas = $("#screen");
let W = 0, H = 0;
function refit() { const d = fitCanvas(canvas); W = d.w; H = d.h; }
refit();
window.addEventListener("resize", refit);

const keys = new Keys();

let scene = "title";         // title | playing | over | win
let state = null;            // populated by init()

function init() {
  state = {
    wtp: START_WTP, cost: START_COST,
    lane: 0,                 // −1 pure cost leader … +1 pure differentiator
    weapon: "cost",
    lastFired: "cost",
    heat: 0, overheated: false, overheatT: 0,
    fireCd: 0,
    score: 0,
    waveIdx: -1,
    speedScale: 1,
    player: { x: (W - STICK_W) / 2, y: H - 34, w: 26, h: 20 },
    bullets: [],
    invaders: [],
    formDir: 1,
    banner: null,            // {text, color, until}
    shake: 0,
    flash: 0,
  };
  nextWave();
}

function gap() { return state.wtp - state.cost; }
function commitment() { return Math.abs(state.lane); }
function multiplier() {
  if (state.overheated) return 1;
  return 1 + 0.5 * clamp((commitment() - 0.45) / 0.4, 0, 1);
}
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

function setBanner(textStr, color, secs = 2.2) {
  state.banner = { text: textStr, color, until: loop.time + secs };
}

/* ----------------------------- waves ------------------------------- */
function nextWave() {
  state.waveIdx++;
  if (state.waveIdx >= WAVES.length) { scene = "win"; return; }
  const w = WAVES[state.waveIdx];
  state.invaders = [];
  state.formDir = 1;

  const fieldW = W - STICK_W;
  if (w.boss) {
    // a single named low-cost entrant + a small escort
    const bw = 96, bh = 64;
    state.invaders.push({
      x: (fieldW - bw) / 2, y: HUD_H + 24, w: bw, h: bh,
      type: "lowcost", boss: true, hp: 30, maxhp: 30, name: "JetSMART",
    });
    for (let i = 0; i < 4; i++) {
      state.invaders.push(mkInvader(60 + i * (fieldW - 160) / 3, HUD_H + 100, i % 2 ? "premium" : "lowcost"));
    }
  } else {
    const cellGapX = (fieldW - 40) / w.cols;
    for (let r = 0; r < w.rows; r++) {
      for (let c = 0; c < w.cols; c++) {
        const type = Math.random() < w.mix ? "lowcost" : "premium";
        state.invaders.push(mkInvader(28 + c * cellGapX, HUD_H + 24 + r * 40, type));
      }
    }
  }
  state.waveTotal = state.invaders.length;
  setBanner(`WAVE ${state.waveIdx + 1} — ${w.label}`, w.boss ? "--simulation" : COL_INK, 2.6);
  beep({ freq: 300, ms: 120, gain: 0.05 });
}

function mkInvader(x, y, type) {
  return { x, y, w: 26, h: 22, type, hp: INV_HP, maxhp: INV_HP, boss: false };
}

/* ---------------------------- firing ------------------------------- */
function fire() {
  if (state.overheated || state.fireCd > 0) return;
  state.fireCd = FIRE_CD;

  // weapon side-effects move the value stick toward your identity
  if (state.weapon === "cost") {
    state.cost = clamp(state.cost + COST_SHOT.dCost, COST_MIN, COST_MAX);
    state.wtp = clamp(state.wtp + COST_SHOT.dWTP, WTP_MIN, WTP_MAX);
    state.lane = clamp(lerp(state.lane, -1, LANE_PULL), -1, 1);
  } else {
    state.wtp = clamp(state.wtp + DIFF_SHOT.dWTP, WTP_MIN, WTP_MAX);
    state.cost = clamp(state.cost + DIFF_SHOT.dCost, COST_MIN, COST_MAX);
    state.lane = clamp(lerp(state.lane, 1, LANE_PULL), -1, 1);
  }

  state.bullets.push({
    x: state.player.x + state.player.w / 2 - 2, y: state.player.y - 6,
    w: 4, h: 12, weapon: state.weapon,
  });
  beep({ type: "square", freq: state.weapon === "cost" ? 520 : 700, ms: 50, gain: 0.03 });
}

function switchWeapon(to) {
  if (state.weapon === to) return;
  state.weapon = to;
  if (!state.overheated) state.heat = Math.min(HEAT_MAX, state.heat + SWITCH_HEAT);   // flip-flopping overheats
  beep({ type: "sine", freq: 320, ms: 40, gain: 0.025 });
}

const lerp = (a, b, t) => a + (b - a) * t;

/* ----------------------------- update ------------------------------ */
function update(dt) {
  if (scene !== "playing") return;

  // input ------------------------------------------------------------
  if (keys.pressed("z")) switchWeapon("cost");
  if (keys.pressed("x")) switchWeapon("diff");
  const ax = (keys.down("left") ? -1 : 0) + (keys.down("right") ? 1 : 0);
  state.player.x = clamp(state.player.x + ax * PLAYER_SPEED * dt, 6, W - STICK_W - state.player.w - 6);
  if (keys.down("space")) fire();
  if (state.fireCd > 0) state.fireCd -= dt;

  // heat / stuck-in-the-middle --------------------------------------
  if (state.overheated) {
    state.overheatT -= dt;
    state.cost = clamp(state.cost + OVERHEAT_DRAIN * 0.5 * dt, COST_MIN, COST_MAX);  // squeezed:
    state.wtp = clamp(state.wtp - OVERHEAT_DRAIN * 0.5 * dt, WTP_MIN, WTP_MAX);      // cost up, WTP down
    if (state.overheatT <= 0) { state.overheated = false; state.heat = 0; }
  } else if (state.heat >= HEAT_MAX) {                 // check before decay so the trigger can't be skipped
    state.overheated = true;
    state.overheatT = OVERHEAT_TIME;
    setBanner("STUCK IN THE MIDDLE!", "--bad", OVERHEAT_TIME);
    state.flash = prefersReducedMotion() ? 0 : 0.5;
    beep({ type: "sawtooth", freq: 140, ms: 240, gain: 0.05 });
  } else {
    state.heat = Math.max(0, state.heat - HEAT_DECAY * dt);
  }

  // bullets ----------------------------------------------------------
  for (const b of state.bullets) b.y -= BULLET_SPEED * dt;
  state.bullets = state.bullets.filter((b) => b.y + b.h > HUD_H);

  // invader formation movement (classic step-and-drop) ---------------
  const w = WAVES[state.waveIdx];
  const alive = state.invaders.length;
  const speedScale = 1 + (1 - alive / Math.max(1, state.waveTotal)) * 1.4;   // fewer left ⇒ faster
  const vx = w.speed * speedScale * state.speedScale * state.formDir;
  // steady descent guarantees the wave reaches your price line — clear it or lose gap
  const descent = (10 + state.waveIdx * 3) * state.speedScale;
  const fieldW = W - STICK_W;
  let hitEdge = false;
  for (const inv of state.invaders) {
    inv.x += vx * dt;
    inv.y += descent * dt;
    if (inv.x < 4 || inv.x + inv.w > fieldW - 4) hitEdge = true;
  }
  if (hitEdge) {
    state.formDir *= -1;
    for (const inv of state.invaders) {
      inv.x = clamp(inv.x, 4, fieldW - 4 - inv.w);
      inv.y += w.drop;
    }
  }

  // bullet ↔ invader collisions -------------------------------------
  for (const b of state.bullets) {
    for (const inv of state.invaders) {
      if (inv.hp <= 0) continue;
      if (!aabb(b, inv)) continue;
      b.dead = true;
      const matched = (b.weapon === "cost" && inv.type === "lowcost") ||
                      (b.weapon === "diff" && inv.type === "premium");
      inv.hp -= matched ? MATCH_DMG : MISS_DMG;
      if (inv.hp <= 0) {
        const base = (matched ? KILL_MATCH : KILL_MISS) * (inv.boss ? 6 : 1);
        state.score += Math.round(base * multiplier());
        if (!prefersReducedMotion()) state.flash = Math.max(state.flash, matched ? 0.18 : 0.08);
        beep({ freq: matched ? 880 : 440, ms: 60, gain: 0.035 });
      } else {
        beep({ freq: 240, ms: 30, gain: 0.02 });   // chipped but not dead — wrong weapon
      }
      break;
    }
  }
  state.bullets = state.bullets.filter((b) => !b.dead);
  state.invaders = state.invaders.filter((inv) => inv.hp > 0);

  // breakthrough: an entrant reaches your price line -----------------
  const priceLine = state.player.y - 4;
  for (const inv of state.invaders) {
    if (inv.y + inv.h >= priceLine) {
      const dmg = inv.boss ? DMG_BOSS : inv.type === "lowcost" ? DMG_LOWCOST : DMG_PREMIUM;
      damageGap(dmg);
      inv.hp = 0;
      if (!prefersReducedMotion()) { state.shake = 0.4; state.flash = 0.4; }
      beep({ type: "sawtooth", freq: 110, ms: 160, gain: 0.05 });
    }
  }
  state.invaders = state.invaders.filter((inv) => inv.hp > 0);

  // wave cleared → demand check -------------------------------------
  if (state.invaders.length === 0 && scene === "playing") {
    demandCheck();
    nextWave();
  }

  if (gap() <= 0) { scene = "over"; beep({ type: "sawtooth", freq: 90, ms: 500, gain: 0.06 }); }

  // decay fx
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2);
}

function damageGap(d) {
  // a breakthrough erodes both blades of your value stick a touch, but mostly the gap
  state.wtp = clamp(state.wtp - d * 0.6, WTP_MIN, WTP_MAX);
  state.cost = clamp(state.cost + d * 0.4, COST_MIN, COST_MAX);
}

function demandCheck() {
  const c = commitment();
  if (c >= 0.6 && !state.overheated) {
    const refill = Math.round(6 + 14 * c);
    const newGap = clamp(gap() + refill, 0, GAP_MAX);
    // push the refill into WTP (you retained premium customers)
    state.wtp = clamp(state.cost + newGap, WTP_MIN, WTP_MAX);
    const bonus = Math.round(120 * c * multiplier());
    state.score += bonus;
    setBanner(`Customers retained — coherent position! +${bonus}`, "--good", 2.4);
  } else {
    state.speedScale = Math.min(1.6, state.speedScale * 1.12);   // entrants smell blood
    setBanner("Position unclear — entrants break through faster", "--warn", 2.4);
  }
}

/* ----------------------------- render ------------------------------ */
function render() {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  rect(ctx, 0, 0, W, H, "--paper-3");

  ctx.save();
  if (state && state.shake > 0 && !prefersReducedMotion()) {
    const s = state.shake * 6;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }

  if (scene === "title") { drawTitle(ctx); ctx.restore(); scanlines(ctx, W, H); return; }

  drawField(ctx);
  drawHud(ctx);
  drawValueStick(ctx);
  drawBanner(ctx);

  if (state.flash > 0 && !prefersReducedMotion()) {
    ctx.fillStyle = `rgba(255,255,255,${state.flash * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();

  if (loop && loop.paused && scene === "playing") drawOverlay(ctx, "PAUSED", "Press P to resume");
  if (scene === "over") drawEndScreen(ctx, false);
  if (scene === "win") drawEndScreen(ctx, true);

  scanlines(ctx, W, H);
}

function drawField(ctx) {
  // price line
  const y = state.player.y - 4;
  ctx.strokeStyle = "rgba(178,58,46,0.35)";
  ctx.setLineDash([6, 6]); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W - STICK_W, y); ctx.stroke();
  ctx.setLineDash([]);

  // invaders
  for (const inv of state.invaders) {
    const col = inv.type === "lowcost" ? COL_LOW : COL_PREM;
    if (inv.boss) {
      sprite(ctx, inv.type === "lowcost" ? INV_LOW : INV_PREM, inv.x, inv.y, inv.w / 8, { 1: col });
      // hp bar + name
      const pct = inv.hp / inv.maxhp;
      rect(ctx, inv.x, inv.y - 12, inv.w, 5, "--rule");
      rect(ctx, inv.x, inv.y - 12, inv.w * pct, 5, "--simulation");
      text(ctx, inv.name, inv.x + inv.w / 2, inv.y - 16, { size: 11, color: "--simulation", align: "center", weight: "600" });
    } else {
      sprite(ctx, inv.type === "lowcost" ? INV_LOW : INV_PREM, inv.x, inv.y, inv.w / 8, { 1: col });
      if (inv.hp < inv.maxhp) {   // show it's been chipped (wrong weapon)
        rect(ctx, inv.x, inv.y - 5, inv.w, 3, "--rule");
        rect(ctx, inv.x, inv.y - 5, inv.w * (inv.hp / inv.maxhp), 3, col);
      }
    }
  }

  // bullets
  for (const b of state.bullets) rect(ctx, b.x, b.y, b.w, b.h, b.weapon === "cost" ? COL_LOW : COL_PREM);

  // player (tinted by active weapon so your "lane" is always visible)
  sprite(ctx, SHIP, state.player.x, state.player.y, state.player.w / 8, { 1: COL_INK });
  const wc = state.weapon === "cost" ? COL_LOW : COL_PREM;
  rect(ctx, state.player.x, state.player.y + state.player.h, state.player.w, 3, wc);
}

function drawHud(ctx) {
  rect(ctx, 0, 0, W - STICK_W, HUD_H, "--paper-2");
  ctx.strokeStyle = cssLine(); ctx.beginPath(); ctx.moveTo(0, HUD_H); ctx.lineTo(W - STICK_W, HUD_H); ctx.stroke();

  text(ctx, `SCORE ${state.score}`, 12, 22, { size: 14, color: COL_INK, weight: "600" });
  text(ctx, `WAVE ${state.waveIdx + 1}/${WAVES.length}`, (W - STICK_W) / 2, 22, { size: 13, color: "--muted", align: "center", weight: "600" });
  const mult = multiplier();
  text(ctx, `×${mult.toFixed(1)}`, W - STICK_W - 12, 22, {
    size: 14, color: mult >= 1.4 ? "--good" : mult > 1.05 ? "--warn" : "--muted", align: "right", weight: "700",
  });

  // shield (gap) bar
  const gx = 12, gy = 34, gw = (W - STICK_W) - 150, gpct = clamp(gap() / GAP_MAX, 0, 1);
  text(ctx, "GAP", gx, gy + 9, { size: 11, color: "--muted", weight: "600" });
  rect(ctx, gx + 34, gy, gw, 9, "--rule");
  rect(ctx, gx + 34, gy, gw * gpct, 9, gpct > 0.5 ? "--good" : gpct > 0.25 ? "--warn" : "--bad");
  text(ctx, String(Math.round(gap())), gx + 34 + gw + 6, gy + 9, { size: 11, color: "--ink", weight: "600" });

  // heat bar + weapon
  const hx = W - STICK_W - 96, hy = 34, hw = 64;
  text(ctx, "HEAT", hx - 30, hy + 9, { size: 11, color: state.overheated ? "--bad" : "--muted", weight: "600" });
  rect(ctx, hx, hy, hw, 9, "--rule");
  rect(ctx, hx, hy, hw * (state.heat / 100), 9, state.overheated ? "--bad" : state.heat > 66 ? "--warn" : "--ink");
}

function drawValueStick(ctx) {
  const x0 = W - STICK_W;
  rect(ctx, x0, 0, STICK_W, H, "--paper-2");
  ctx.strokeStyle = cssLine(); ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0, H); ctx.stroke();

  const cx = x0 + STICK_W / 2;
  const top = 40, bot = H - 56;
  const yFor = (v) => lerp(bot, top, (v - STICK_VMIN) / (STICK_VMAX - STICK_VMIN));

  text(ctx, "VALUE", cx, 18, { size: 10, color: "--muted", align: "center", weight: "600" });
  text(ctx, "STICK", cx, 30, { size: 10, color: "--muted", align: "center", weight: "600" });

  // axis
  ctx.strokeStyle = cssLine(); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, bot); ctx.stroke();

  const yW = yFor(state.wtp), yC = yFor(state.cost);
  const gpct = clamp(gap() / GAP_MAX, 0, 1);
  const gapCol = gpct > 0.5 ? "--good" : gpct > 0.25 ? "--warn" : "--bad";
  rect(ctx, cx - 9, yW, 18, yC - yW, gapCol);              // the wedge

  rect(ctx, cx - 16, yW - 1, 32, 3, COL_PREM);             // WTP blade
  rect(ctx, cx - 16, yC - 1, 32, 3, COL_LOW);              // Cost blade
  text(ctx, "WTP", cx, yW - 6, { size: 10, color: COL_PREM, align: "center", weight: "600" });
  text(ctx, Math.round(state.wtp), cx + 22, yW + 3, { size: 10, color: "--muted", align: "left" });
  text(ctx, "COST", cx, yC + 14, { size: 10, color: COL_LOW, align: "center", weight: "600" });
  text(ctx, Math.round(state.cost), cx + 22, yC + 3, { size: 10, color: "--muted", align: "left" });

  // identity readout
  const c = commitment();
  let id = "STRADDLING", idc = "--bad";
  if (c >= 0.45 && state.lane < 0) { id = "COST LEADER"; idc = "--good"; }
  else if (c >= 0.45 && state.lane > 0) { id = "DIFFERENTIATOR"; idc = "--quiz"; }
  text(ctx, id, cx, H - 30, { size: 9.5, color: idc, align: "center", weight: "700" });
  // lane meter
  const lmW = STICK_W - 20, lmx = x0 + 10, lmy = H - 20;
  rect(ctx, lmx, lmy, lmW, 5, "--rule");
  rect(ctx, lmx + lmW / 2 - 1, lmy - 2, 2, 9, "--muted");
  const px = lmx + lmW / 2 + (state.lane * lmW) / 2 - 2;
  rect(ctx, px, lmy - 1, 4, 7, idc);
}

function drawBanner(ctx) {
  if (!state.banner || loop.time > state.banner.until) return;
  const b = state.banner;
  text(ctx, b.text, (W - STICK_W) / 2, HUD_H + 30, { size: 15, color: b.color, align: "center", weight: "700" });
}

function drawTitle(ctx) {
  rect(ctx, 0, 0, W, H, "--paper-3");
  text(ctx, "👾 MARGIN INVADERS", W / 2, H / 2 - 40, { size: 30, color: "--ink", align: "center", weight: "800" });
  text(ctx, "Defend WTP − Cost. Commit to one weapon.", W / 2, H / 2, { size: 14, color: "--muted", align: "center" });
  text(ctx, "🟢 Z cost-cuts   ·   🔵 X differentiation   ·   Space fire", W / 2, H / 2 + 26, { size: 13, color: "--ink", align: "center" });
  text(ctx, "Press Start (or Space) ▶", W / 2, H / 2 + 58, { size: 14, color: "--simulation", align: "center", weight: "700" });
}

function drawOverlay(ctx, title, sub) {
  ctx.fillStyle = "rgba(20,25,30,0.55)"; ctx.fillRect(0, 0, W, H);
  text(ctx, title, W / 2, H / 2 - 8, { size: 28, color: "--paper", align: "center", weight: "800" });
  text(ctx, sub, W / 2, H / 2 + 22, { size: 14, color: "--paper", align: "center" });
}

function drawEndScreen(ctx, won) {
  ctx.fillStyle = "rgba(20,25,30,0.72)"; ctx.fillRect(0, 0, W, H);
  const c = commitment();
  let verdict, vsub, vcol;
  if (state.lane <= -0.45) {
    verdict = "CLEAR COST LEADER"; vcol = "--good";
    vsub = "JetSMART couldn't undercut you — your low cost was the wall.";
  } else if (state.lane >= 0.45) {
    verdict = "PREMIUM DIFFERENTIATOR"; vcol = "--quiz";
    vsub = "You lifted WTP and defended it — entrants couldn't match the premium.";
  } else {
    verdict = "STUCK IN THE MIDDLE"; vcol = "--bad";
    vsub = "Squeezed from both sides — low-cost undercut you, premium out-differentiated you.";
  }
  text(ctx, won ? "MARKET DEFENDED" : "GAME OVER", W / 2, H / 2 - 70, { size: 30, color: "--paper", align: "center", weight: "800" });
  text(ctx, verdict, W / 2, H / 2 - 30, { size: 22, color: vcol, align: "center", weight: "800" });
  text(ctx, vsub, W / 2, H / 2 + 0, { size: 13, color: "--paper", align: "center" });
  text(ctx, `Final score ${state.score}   ·   commitment ${(c * 100).toFixed(0)}%`, W / 2, H / 2 + 34, { size: 14, color: "--paper", align: "center", weight: "600" });
  text(ctx, "Press Start (or Space) to play again ▶", W / 2, H / 2 + 64, { size: 13, color: "--paper", align: "center" });
}

function cssLine() { return getComputedStyle(document.documentElement).getPropertyValue("--rule").trim() || "#ccc"; }

/* ------------------------- loop + controls ------------------------- */
const loop = new GameLoop({ update, render });
loop.start();

const startBtn = $("#startBtn");
const pauseBtn = $("#pauseBtn");
const muteBtn = $("#muteBtn");
const statusLine = $("#statusLine");

function startGame() {
  scene = "playing";
  loop.paused = false;
  init();
  pauseBtn.disabled = false;
  startBtn.textContent = "↻ Restart";
  statusLine.textContent = "Pick a lane (Z / X), then hold it.";
  canvas.focus();
}

function togglePause() {
  if (scene !== "playing") return;
  loop.togglePause();
  pauseBtn.textContent = loop.paused ? "▶ Resume" : "⏸ Pause";
}

function syncMute() {
  muteBtn.textContent = isMuted() ? "🔇 Sound off" : "🔊 Sound on";
}

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);
muteBtn.addEventListener("click", () => { setMuted(!isMuted()); syncMute(); });

// keyboard controls that must work even while update() is paused / not playing
window.addEventListener("keydown", (e) => {
  const k = (e.key || "").toLowerCase();
  if (k === "p") { togglePause(); }
  else if (k === "m") { setMuted(!isMuted()); syncMute(); }
  else if ((k === " " || k === "enter") && scene !== "playing") { e.preventDefault(); startGame(); }
});

syncMute();

// Optional test seam (gated): expose read-only state for automated smoke tests
// when the page is opened with ?test in the URL. No effect in normal play.
if (typeof location !== "undefined" && new URLSearchParams(location.search).has("test")) {
  window.__mi = { scene: () => scene, state: () => state, start: startGame };
}
