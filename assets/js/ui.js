/* ============================================================
   ui.js — tiny shared UI helpers used across games.
   No dependencies. Import as an ES module:
     import { el, $, slider, scoreColor, fmt } from "../../../assets/js/ui.js";
   (adjust the ../ depth to your folder)
   ============================================================ */

/** querySelector shorthand */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Create an element: el("div", {class:"card"}, [child, "text"]) */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  for (const c of [].concat(children)) {
    if (c == null) continue;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  return node;
}

/** Format a number nicely. fmt(1234.5) -> "1,234.5"; fmt(12, {money:true}) -> "$12" */
export function fmt(n, { money = false, dp = 0 } = {}) {
  const s = Number(n).toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  return money ? "£" + s : s;
}

/** Read a CSS custom property off :root (e.g. cssVar("--ink")). */
export function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
}

/** Map a 0..100 score to a traffic-light colour (CSS var values). */
export function scoreColor(pct) {
  if (pct >= 66) return cssVar("--good");
  if (pct >= 33) return cssVar("--warn");
  return cssVar("--bad");
}

/**
 * Build a labelled slider and wire it up.
 * mount(parent, {label, min, max, value, step, suffix, onInput})
 * Returns a getter function for the current value; the getter also
 * carries a `.set(v)` to move the slider programmatically (updates the
 * readout without firing onInput — recompute yourself after setting).
 */
export function slider(parent, { label, min = 0, max = 100, value = 50, step = 1, suffix = "", onInput }) {
  const valSpan = el("span", { class: "val" }, [String(value) + suffix]);
  const input = el("input", { type: "range", min, max, value, step });
  const field = el("div", { class: "slider-field" }, [
    el("label", {}, [document.createTextNode(label), valSpan]),
    input,
  ]);
  const read = () => Number(input.value);
  input.addEventListener("input", () => {
    valSpan.textContent = input.value + suffix;
    onInput && onInput(read());
  });
  read.set = (v) => {
    input.value = v;
    valSpan.textContent = input.value + suffix;
  };
  parent.appendChild(field);
  return read;
}

/** A horizontal progress bar whose width + colour reflect a 0..100 pct. */
export function bar(parent) {
  const span = el("span");
  const wrap = el("div", { class: "bar" }, [span]);
  parent.appendChild(wrap);
  return (pct) => {
    span.style.width = Math.max(0, Math.min(100, pct)) + "%";
    span.style.background = scoreColor(pct);
  };
}

/** One-line verdict + collapsed "Why?" — the standard move/answer feedback. */
export function feedbackBlock({ tone = "flat", verdict, why }) {
  const box = el("div", { class: "feedback " + tone });
  box.appendChild(el("p", { class: "feedback__verdict", html: verdict }));
  if (why) {
    box.appendChild(el("details", { class: "feedback__why" }, [
      el("summary", {}, ["Why?"]),
      el("div", { class: "feedback__why-body", html: why }),
    ]));
  }
  return box;
}

/** Animate a number up to its final value (instant under reduced motion). */
export function countUp(node, value, { duration = 700, format = (v) => String(Math.round(v)) } = {}) {
  if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
    node.textContent = format(value);
    return;
  }
  const t0 = performance.now();
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / duration);
    node.textContent = format(value * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Land an element with a rubber-stamp settle. Returns the element. */
export function stamp(node) {
  node.classList.add("stamp-in");
  return node;
}
