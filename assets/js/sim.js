/* ============================================================
   sim.js — helpers for decision simulations.
   - clamp / lerp maths
   - a dependency-free line chart on <canvas> (no CDN needed)
   - a tiny round-based game-state container

   Usage:
     import { LineChart, clamp } from "../../../assets/js/sim.js";
   ============================================================ */

import { cssVar } from "./ui.js";

export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Minimal multi-series line chart drawn on a <canvas>.
 * No external libraries — keeps the playground zero-dependency.
 *
 *   const chart = new LineChart(canvasEl, { series: [{name:"You", color:"#5b8cff"}, ...] });
 *   chart.push([profitYou, profitRival]);   // one value per series, per round
 *   chart.reset();
 */
export class LineChart {
  constructor(canvas, { series, yLabel = "", animate = true } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.series = series;
    this.yLabel = yLabel;
    this.data = series.map(() => []);
    this._fitToParent();
    window.addEventListener("resize", () => { this._fitToParent(); this.draw(); });
  }

  _fitToParent() {
    const ratio = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || 600;
    const h = this.canvas.clientHeight || 300;
    this.canvas.width = w * ratio;
    this.canvas.height = h * ratio;
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.w = w; this.h = h;
  }

  reset() { this.data = this.series.map(() => []); this.draw(); }

  push(values) {
    values.forEach((v, i) => this.data[i].push(v));
    this.draw();
  }

  draw() {
    const { ctx, w, h } = this;
    const pad = { l: 48, r: 14, t: 16, b: 26 };
    ctx.clearRect(0, 0, w, h);

    // theme-derived colours so the chart reads on any background
    const axisColor = cssVar("--rule") || "#c7ccc2";
    const labelColor = cssVar("--muted") || "#6c7178";
    const inkColor = cssVar("--ink") || "#15191e";

    const all = this.data.flat();
    const max = Math.max(1, ...all);
    const min = Math.min(0, ...all);
    const n = Math.max(2, ...this.data.map((d) => d.length));

    const x = (i) => pad.l + (i / (n - 1)) * (w - pad.l - pad.r);
    const y = (v) => pad.t + (1 - (v - min) / (max - min || 1)) * (h - pad.t - pad.b);

    // axes + zero line
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, h - pad.b); ctx.lineTo(w - pad.r, h - pad.b); ctx.stroke();
    if (min < 0) {
      ctx.strokeStyle = labelColor;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(pad.l, y(0)); ctx.lineTo(w - pad.r, y(0)); ctx.stroke();
      ctx.setLineDash([]);
    }

    // y labels
    ctx.fillStyle = labelColor;
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "right";
    ctx.fillText(Math.round(max).toString(), pad.l - 6, y(max) + 4);
    ctx.fillText(Math.round(min).toString(), pad.l - 6, y(min) + 4);

    // series
    this.data.forEach((d, si) => {
      if (d.length === 0) return;
      ctx.strokeStyle = this.series[si].color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      d.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
      ctx.stroke();
      // last-point dot
      const li = d.length - 1;
      ctx.fillStyle = this.series[si].color;
      ctx.beginPath(); ctx.arc(x(li), y(d[li]), 3.5, 0, Math.PI * 2); ctx.fill();
    });

    // legend
    let lx = pad.l + 4;
    ctx.textAlign = "left";
    this.series.forEach((s) => {
      ctx.fillStyle = s.color;
      ctx.fillRect(lx, pad.t - 2, 10, 10);
      ctx.fillStyle = inkColor;
      ctx.fillText(s.name, lx + 14, pad.t + 7);
      lx += ctx.measureText(s.name).width + 40;
    });
  }
}
