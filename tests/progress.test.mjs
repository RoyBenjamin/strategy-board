import { test } from "node:test";
import assert from "node:assert/strict";
import { recordResult, getProgress } from "../assets/js/progress.js";

const fakeStorage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
};

test("records a first play with best", () => {
  const s = fakeStorage();
  recordResult("vrio-quiz", { score: 7, max: 10, label: "Solid", display: "7/10" }, s);
  const p = getProgress(s)["vrio-quiz"];
  assert.equal(p.plays, 1);
  assert.deepEqual(p.best, { s: 7, m: 10, l: "Solid", d: "7/10" });
  assert.ok(p.at > 0);
});

test("increments plays and keeps the better best", () => {
  const s = fakeStorage();
  recordResult("go-global", { score: 20, max: 30, label: "Getting there", display: "20/30" }, s);
  recordResult("go-global", { score: 27, max: 30, label: "Globally fluent", display: "27/30" }, s);
  recordResult("go-global", { score: 10, max: 30, label: "Another look", display: "10/30" }, s);
  const p = getProgress(s)["go-global"];
  assert.equal(p.plays, 3);
  assert.equal(p.best.s, 27);
  assert.equal(p.best.l, "Globally fluent");
});

test("handles unmaxed (money/wedge) scores", () => {
  const s = fakeStorage();
  recordResult("winners-curse", { score: -12, label: "Serial overpayer", display: "£-12m" }, s);
  recordResult("winners-curse", { score: 31, label: "Disciplined acquirer", display: "£31m" }, s);
  assert.equal(getProgress(s)["winners-curse"].best.s, 31);
});

test("no-ops without storage and survives corrupt/throwing storage", () => {
  assert.doesNotThrow(() => recordResult("x", { score: 1, label: "y" }, null));
  assert.deepEqual(getProgress(null), {});
  const corrupt = { getItem: () => "not json{{{", setItem: () => {} };
  assert.deepEqual(getProgress(corrupt), {});
  assert.doesNotThrow(() => recordResult("x", { score: 1, label: "y" }, corrupt));
  const thrower = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); } };
  assert.deepEqual(getProgress(thrower), {});
  assert.doesNotThrow(() => recordResult("x", { score: 1, label: "y" }, thrower));
});

test("missing gameId is a no-op", () => {
  const s = fakeStorage();
  recordResult("", { score: 1, label: "y" }, s);
  assert.deepEqual(getProgress(s), {});
});
