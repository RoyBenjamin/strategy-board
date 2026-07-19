/* ============================================================
   share.js — zero-backend result sharing + challenge links.

   A finished run becomes a chat-ready line + URL whose hash
   carries {v:1, g, l, s, m?} (see results-core.js). Opening
   that link shows a banner; finishing the game compares runs.

   SECURITY: payload strings arrive from the URL — render them
   as text nodes only, never via innerHTML.
   ============================================================ */

import { el } from "./ui.js";
import { encodeChallenge, decodeChallenge, beats, gameIdFromPath } from "./results-core.js";

let activeChallenge = null;

/** Call once on page load. Shows the challenge banner when the URL carries one. */
export function initChallenge() {
  const p = decodeChallenge(location.hash);
  if (!p || p.g !== gameIdFromPath(location.pathname)) return null;
  activeChallenge = p;
  const banner = el("aside", { class: "challenge-banner", role: "note" }, [
    el("span", { class: "challenge-banner__icon" }, ["🎯"]),
    el("p", { class: "challenge-banner__text" }, [
      "A classmate finished with ",
      el("strong", {}, [p.l]),                       // text node — untrusted
      p.m != null ? ` (${p.s}/${p.m})` : "",
      " — beat their read.",
    ]),
    el("button", {
      class: "challenge-banner__x", "aria-label": "Dismiss challenge",
      onclick: () => banner.remove(),
    }, ["×"]),
  ]);
  const topbar = document.querySelector(".topbar");
  if (topbar) topbar.insertAdjacentElement("afterend", banner);
  else document.body.prepend(banner);
  return p;
}

function challengeLine(result) {
  const won = beats({ s: result.score, m: result.max }, activeChallenge);
  const theirs = activeChallenge.m != null ? `${activeChallenge.s}/${activeChallenge.m}` : String(activeChallenge.s);
  return el("p", { class: "share-card__vs " + (won ? "good" : "bad") }, [
    won ? "🏁 You beat the challenge — they had " : "🏁 Their read stands — they had ",
    el("strong", {}, [activeChallenge.l]),           // text node — untrusted
    ` (${theirs}).`,
  ]);
}

/** Mount the end-of-run share card. */
export function mountShare(mount, { emoji, title, label, score, max, display }) {
  const g = gameIdFromPath(location.pathname);
  const url = location.origin + location.pathname + "#c=" +
    encodeChallenge({ g, l: label, s: score, ...(max != null ? { m: max } : {}) });
  const text = `${emoji} ${title} — ${label}${display ? ` (${display})` : ""}. Beat my read: ${url}`;

  const card = el("div", { class: "share-card" });
  if (activeChallenge) card.appendChild(challengeLine({ score, max }));
  card.appendChild(el("p", { class: "share-card__eyebrow" }, ["📣 Challenge the cohort"]));
  card.appendChild(el("p", { class: "share-card__line" }, [
    `${emoji} ${title} — `, el("strong", {}, [label]), display ? ` · ${display}` : "",
  ]));

  const fallback = el("input", {
    class: "share-card__fallback", type: "text", readonly: "readonly",
    value: text, "aria-label": "Challenge text to copy", style: "display:none",
  });
  const btn = el("button", { class: "btn", onclick: copy }, ["📋 Copy challenge"]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "✅ Copied — paste it in the group chat";
      setTimeout(() => (btn.textContent = "📋 Copy challenge"), 2500);
    } catch {
      fallback.style.display = "block";
      fallback.focus();
      fallback.select();
    }
  }

  const linkedin = el("a", {
    class: "btn ghost",
    href: "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url),
    target: "_blank", rel: "noopener",
  }, ["in Share on LinkedIn"]);
  card.appendChild(el("div", { class: "share-card__acts" }, [btn, linkedin, fallback]));
  mount.appendChild(card);
  return card;
}
