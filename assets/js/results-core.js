/* ============================================================
   results-core.js — pure logic for challenge links & progress.
   No DOM, no storage, no network — unit-tested via `node --test`.

   Challenge payload (versioned): {v:1, g: gameId, l: label,
   s: score, m?: max}. Encoded base64url in the URL hash: #c=<tok>.
   ============================================================ */

/** Game id = the game's folder name. Works for page paths and games.json paths. */
export function gameIdFromPath(pathname) {
  const parts = String(pathname).split("/").filter(Boolean);
  if (parts[parts.length - 1] === "index.html") parts.pop();
  return parts[parts.length - 1] || "";
}

export function encodeChallenge({ g, l, s, m }) {
  const json = JSON.stringify({ v: 1, g, l, s, ...(m != null ? { m } : {}) });
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Parse "#c=<token>" (or "c=<token>"). Returns the payload or null — never throws. */
export function decodeChallenge(hash) {
  try {
    const match = /^#?c=([A-Za-z0-9_-]+)$/.exec(hash || "");
    if (!match) return null;
    const b64 = match[1].replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const p = JSON.parse(new TextDecoder().decode(bytes));
    if (p === null || typeof p !== "object") return null;
    if (p.v !== 1 || typeof p.g !== "string" || typeof p.l !== "string" || typeof p.s !== "number") return null;
    if (p.m != null && typeof p.m !== "number") return null;
    return p;
  } catch {
    return null;
  }
}

const norm = (r) => (r.m > 0 ? r.s / r.m : r.s);

/** Does `result` strictly beat `challenge`? Ties go to the challenger. */
export function beats(result, challenge) {
  return norm(result) > norm(challenge);
}

/** Better of two results ({s, m?, l, d?}); `a` wins ties — first achievement stands. */
export function bestOf(a, b) {
  if (!a) return b;
  if (!b) return a;
  return beats(b, a) ? b : a;
}
