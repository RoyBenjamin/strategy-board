# 🕹️ arcade.js — shared arcade engine — Spec

> Target repo path: `assets/js/arcade.js`. **Spec only — do not implement until build time.**
> Build this **first** (before the arcade games). It is the vanilla, zero-dependency layer that the retro games (Margin Invaders, Platform Pac-Maze, Scenario Storm, and optionally Trade Routes / Portfolio Tetris) share, so they don't each re-write a game loop.

## 🔒 Constraints
- Pure vanilla ES module. **No dependencies, no network, no AI, no audio files.** Mirrors the style of `sim.js`/`ui.js`.
- Imports `cssVar` from `ui.js` so all drawing uses **theme tokens** (the games stay on-brand: `--ink`, `--paper`, spot colours, `--mono` font).
- Must honour `prefers-reduced-motion` and always provide pause + visibility handling.

## 📦 What it must export
1. **`fitCanvas(canvas)`** — set canvas backing store to `clientWidth/Height × devicePixelRatio` and scale the context (same trick as `LineChart._fitToParent`). Re-run on resize. Returns `{w, h}` in CSS pixels.
2. **`class GameLoop`**
   - `new GameLoop({update, render, fps=60})`. `update(dt)` runs on a **fixed timestep** (accumulator pattern so physics is frame-rate independent); `render(alpha)` draws.
   - `.start() / .stop() / .togglePause()`; exposes `.paused`, `.time`, `.frame`.
   - Auto-pauses on `document.visibilitychange` (tab hidden) and on window blur.
   - If `prefers-reduced-motion` is set: cap motion/flash, still fully playable; never strobe.
3. **`class Keys`** — keyboard state helper.
   - Tracks arrows + WASD + Space + Enter + P (pause) + M (mute). `.down('left')`, `.pressed('space')` (edge-triggered), `.axis()` → `{x,y}` in −1..1.
   - `preventDefault` for arrows/space so the page doesn't scroll during play. Attaches to `window`; `.destroy()` to clean up.
4. **Draw helpers** (all take the 2D context; colours via `cssVar`):
   - `rect(ctx,x,y,w,h,color)`, `text(ctx,str,x,y,{size=12,color,align,font=mono})`, `sprite(ctx,grid,x,y,cell,colors)` where `grid` is a small 2D array of colour indices (lets games draw chunky pixel-art invaders/ghosts/ships without image files), `scanlines(ctx,w,h)` for a subtle CRT overlay using `--grid`.
   - `aabb(a,b)` → boolean overlap test for `{x,y,w,h}` rectangles.
5. **`beep({type='square', freq=440, ms=80, gain=0.04})`** — one-shot WebAudio tone via a shared `AudioContext` (created lazily on first user gesture). **Global mute defaults to ON** (`setMuted(true)` initial); games expose an unmute toggle. No audio assets, ever.
6. **`hud(ctx, {score, lives, level, message})`** — convenience to draw a consistent arcade HUD strip in the `--mono` font.

## 🧩 How games use it (pattern, for reference)
```
import { fitCanvas, GameLoop, Keys, rect, text, sprite, aabb, beep } from "../../../assets/js/arcade.js";
const { w, h } = fitCanvas(canvas);
const keys = new Keys();
const loop = new GameLoop({
  update(dt){ /* move entities from keys.axis(), run spec's model, collisions via aabb */ },
  render(){ /* clear; draw sprites/HUD; on game over draw verdict + framework debrief */ },
});
loop.start();
```

## 🎓 Why it exists (design intent)
Keeps every arcade game **consistent, on-brand, and zero-dependency**, and keeps the *strategy model* (the part that teaches) cleanly separated in each game's `game.js` from the *plumbing* (loop, input, draw). A game is then ~150–250 lines of model + rendering, not a bespoke engine.

## ✅ Status / TODO
- [ ] Implement `fitCanvas`, `GameLoop` (fixed timestep + pause/visibility), `Keys`
- [ ] Draw helpers (`rect/text/sprite/scanlines/aabb/hud`) using theme tokens
- [ ] `beep` (WebAudio, mute-on-by-default)
- [ ] `prefers-reduced-motion` handling verified
- [ ] Validated by Margin Invaders (the arcade trial) before reuse elsewhere
