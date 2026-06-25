/* ============================================================
   arcade.js — shared, zero-dependency arcade engine.
   The retro real-time games (Margin Invaders, Pac-Maze, Scenario
   Storm…) share this so each only writes its *strategy model* +
   rendering, not a bespoke game loop.

   Vanilla ES module. No deps, no network, no AI, no audio files.
   All drawing uses theme tokens via cssVar so games stay on-brand.

     import { fitCanvas, GameLoop, Keys, rect, text, sprite,
              scanlines, aabb, beep, setMuted } from "../../../assets/js/arcade.js";
   ============================================================ */

import { cssVar } from "./ui.js";

const MONO = "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace";

/** True if the user asked for reduced motion. Games + helpers read this
    to drop screen-shake/flash and never strobe. */
const _rmq =
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };
export const prefersReducedMotion = () => _rmq.matches;

/* ------------------------------------------------------------
   Colour resolution: accept a theme token ("--ink") or any
   literal CSS colour ("#fff", "rgba(...)"). Tokens are cached.
   ------------------------------------------------------------ */
const _colorCache = new Map();
function resolveColor(c) {
  if (!c) return cssVar("--ink");
  if (c[0] === "-" && c[1] === "-") {
    if (!_colorCache.has(c)) _colorCache.set(c, cssVar(c));
    return _colorCache.get(c);
  }
  return c;
}
/** Drop cached token lookups (e.g. after a theme change). */
export function clearColorCache() { _colorCache.clear(); }

/* ============================================================
   fitCanvas — size the backing store to clientW/H × dpr and
   scale the context so 1 unit == 1 CSS pixel. Returns {w,h} in
   CSS pixels. Re-run on resize. (Same trick as LineChart.)
   ============================================================ */
export function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 600;
  const h = canvas.clientHeight || 400;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { w, h };
}

/* ============================================================
   GameLoop — fixed-timestep update, free render.
     new GameLoop({ update, render, fps=60 })
       update(dt)     dt in seconds, fixed step (frame-rate safe)
       render(alpha)  alpha 0..1 = interpolation into next step
     .start() .stop() .togglePause()
     .paused .time .frame .reducedMotion
   Auto-pauses when the tab is hidden or the window loses focus.
   ============================================================ */
export class GameLoop {
  constructor({ update, render, fps = 60 } = {}) {
    this.update = update || (() => {});
    this.render = render || (() => {});
    this.paused = false;
    this.time = 0;
    this.frame = 0;
    this.reducedMotion = prefersReducedMotion();

    this._stepMs = 1000 / fps;
    this._stepSec = 1 / fps;
    this._acc = 0;
    this._last = 0;
    this._running = false;

    this._tick = this._tick.bind(this);
    this._onHide = () => { if (document.hidden) this.paused = true; };
    this._onBlur = () => { this.paused = true; };
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._last = performance.now();
    this._acc = 0;
    document.addEventListener("visibilitychange", this._onHide);
    window.addEventListener("blur", this._onBlur);
    this._raf = requestAnimationFrame(this._tick);
  }

  stop() {
    this._running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    document.removeEventListener("visibilitychange", this._onHide);
    window.removeEventListener("blur", this._onBlur);
  }

  togglePause() { this.paused = !this.paused; }

  _tick(now) {
    if (!this._running) return;
    this._raf = requestAnimationFrame(this._tick);

    // While paused, freeze the simulation but keep rendering so the
    // game can draw a "PAUSED" overlay. Reset the clock so we don't
    // run a burst of catch-up steps on resume.
    if (this.paused) { this._last = now; this.render(0); return; }

    let elapsed = now - this._last;
    this._last = now;
    if (elapsed > 250) elapsed = 250;      // guard against spiral-of-death
    this._acc += elapsed;

    while (this._acc >= this._stepMs) {
      this.update(this._stepSec);
      this.time += this._stepSec;
      this.frame++;
      this._acc -= this._stepMs;
    }
    this.render(this._acc / this._stepMs);
  }
}

/* ============================================================
   Keys — keyboard state with edge detection.
     .down(name)     held right now
     .pressed(name)  true once per physical press (consumes it)
     .axis()         {x,y} in -1..1 (x: right+, y: down+)
   Logical names: left right up down space enter pause mute.
   Any raw key char also works, e.g. .pressed('z').
   Arrows + Space are preventDefault'd so the page won't scroll.
   ============================================================ */
const KEY_ALIASES = {
  left:  ["arrowleft", "a"],
  right: ["arrowright", "d"],
  up:    ["arrowup", "w"],
  down:  ["arrowdown", "s"],
  space: [" ", "spacebar"],
  enter: ["enter"],
  pause: ["p"],
  mute:  ["m"],
};
const PREVENT = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "spacebar"]);

export class Keys {
  constructor(target = window) {
    this._target = target;
    this._held = new Set();
    this._pressed = new Set();   // edge: cleared as it is consumed

    this._onDown = (e) => {
      const k = (e.key || "").toLowerCase();
      if (PREVENT.has(k)) e.preventDefault();
      if (!e.repeat) this._pressed.add(k);
      this._held.add(k);
    };
    this._onUp = (e) => {
      const k = (e.key || "").toLowerCase();
      this._held.delete(k);
    };
    target.addEventListener("keydown", this._onDown);
    target.addEventListener("keyup", this._onUp);
  }

  _keysFor(name) {
    const n = name.toLowerCase();
    return KEY_ALIASES[n] || [n];
  }

  down(name) {
    return this._keysFor(name).some((k) => this._held.has(k));
  }

  /** Edge-triggered: returns true once, then consumes the press. */
  pressed(name) {
    const keys = this._keysFor(name);
    if (keys.some((k) => this._pressed.has(k))) {
      keys.forEach((k) => this._pressed.delete(k));
      return true;
    }
    return false;
  }

  axis() {
    let x = 0, y = 0;
    if (this.down("left")) x -= 1;
    if (this.down("right")) x += 1;
    if (this.down("up")) y -= 1;
    if (this.down("down")) y += 1;
    return { x, y };
  }

  destroy() {
    this._target.removeEventListener("keydown", this._onDown);
    this._target.removeEventListener("keyup", this._onUp);
    this._held.clear();
    this._pressed.clear();
  }
}

/* ============================================================
   Draw helpers — all take the 2D context; colours via cssVar
   tokens ("--ink") or literals.
   ============================================================ */
export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = resolveColor(color);
  ctx.fillRect(x, y, w, h);
}

export function text(ctx, str, x, y, { size = 12, color = "--ink", align = "left", baseline = "alphabetic", font = MONO, weight = "500" } = {}) {
  ctx.fillStyle = resolveColor(color);
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

/**
 * Draw chunky pixel-art from a small 2D array of colour indices.
 *   grid    rows of indices; 0 / null / "." = transparent
 *   x,y     top-left in CSS px
 *   cell    pixel size of each grid square
 *   colors  index -> colour (token or literal); index 0 is skipped
 */
export function sprite(ctx, grid, x, y, cell, colors) {
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const idx = row[c];
      if (!idx || idx === ".") continue;
      ctx.fillStyle = resolveColor(colors[idx]);
      ctx.fillRect(x + c * cell, y + r * cell, cell, cell);
    }
  }
}

/** Subtle CRT scanline overlay using --grid. Skipped under reduced motion. */
export function scanlines(ctx, w, h, step = 3) {
  if (prefersReducedMotion()) return;
  ctx.save();
  ctx.fillStyle = resolveColor("--grid");
  for (let y = 0; y < h; y += step) ctx.fillRect(0, y, w, 1);
  ctx.restore();
}

/** Axis-aligned bounding-box overlap test for {x,y,w,h} rects. */
export function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* ============================================================
   hud — a consistent arcade status strip in the mono font.
     hud(ctx, { score, lives, level, message, x, y, w })
   ============================================================ */
export function hud(ctx, { score, lives, level, message, x = 12, y = 20, w = null } = {}) {
  if (score != null) text(ctx, `SCORE ${score}`, x, y, { size: 13, color: "--ink", weight: "600" });
  if (level != null && w != null) {
    text(ctx, `WAVE ${level}`, x + w / 2, y, { size: 13, color: "--ink", align: "center", weight: "600" });
  } else if (level != null) {
    text(ctx, `WAVE ${level}`, x + 150, y, { size: 13, color: "--ink", weight: "600" });
  }
  if (lives != null && w != null) {
    text(ctx, `${lives}`, x + w - 12, y, { size: 13, color: "--simulation", align: "right", weight: "600" });
  }
  if (message) {
    text(ctx, message, (w != null ? x + w / 2 : x), y + 18, { size: 12, color: "--muted", align: w != null ? "center" : "left" });
  }
}

/* ============================================================
   beep — one-shot WebAudio tone via a shared, lazily-created
   AudioContext. Global mute defaults ON; games expose an
   unmute toggle. No audio assets, ever.
   ============================================================ */
let _ctx = null;
let _muted = true;   // OFF by default per spec

export function setMuted(v) { _muted = !!v; }
export function isMuted() { return _muted; }
export function toggleMuted() { _muted = !_muted; return _muted; }

function audioCtx() {
  if (_ctx) return _ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  _ctx = new AC();
  return _ctx;
}

export function beep({ type = "square", freq = 440, ms = 80, gain = 0.04 } = {}) {
  if (_muted) return;
  const ctx = audioCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();      // needs a prior user gesture
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  // tiny attack/release so tones don't click
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(gain, now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
  osc.connect(g).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + ms / 1000 + 0.02);
}
