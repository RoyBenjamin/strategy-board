/* ============================================================
   progress.js — quiet localStorage progression. One key holds
   { [gameId]: {plays, at, best:{s, m?, l, d?}} }. Personal bests
   only — no badges, no streaks. Silently no-ops when storage is
   unavailable (private mode, file://, disabled).
   ============================================================ */

import { bestOf } from "./results-core.js";

const KEY = "strategy.progress.v1";

function defaultStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

function read(storage) {
  try {
    const raw = storage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data !== null && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

export function getProgress(storage = defaultStorage()) {
  if (!storage) return {};
  return read(storage);
}

export function recordResult(gameId, { score, max, label, display }, storage = defaultStorage()) {
  if (!storage || !gameId) return;
  try {
    const data = read(storage);
    const prev = data[gameId];
    const next = { s: score, ...(max != null ? { m: max } : {}), l: label, ...(display ? { d: display } : {}) };
    data[gameId] = {
      plays: ((prev && prev.plays) || 0) + 1,
      at: Date.now(),
      best: bestOf(prev && prev.best, next),
    };
    storage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* progression silently off */
  }
}
