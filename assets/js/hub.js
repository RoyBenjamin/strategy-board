/* ============================================================
   hub.js — renders "the board" from games.json.
   The board is a responsive grid of type-coded play cards; each
   card carries its session coordinate (S2 … S10) and topic.
   Add a game = add an entry to games.json.
   ============================================================ */

import { el } from "./ui.js";
import { getProgress } from "./progress.js";
import { gameIdFromPath } from "./results-core.js";
import { AUTHOR } from "./byline.js";

const TYPE_LABEL = { simulation: "Simulation", framework: "Framework", quiz: "Quiz" };

async function main() {
  const mount = document.querySelector("#hub");
  let data;
  try {
    const res = await fetch("games.json");
    data = await res.json();
  } catch (err) {
    mount.appendChild(
      el("div", { class: "panel" }, [
        el("h2", {}, ["Couldn't load the board"]),
        el("p", { class: "muted" }, [
          "games.json didn't load. If you opened this file directly, run a local server — ",
          el("span", { class: "kbd" }, ["python3 -m http.server"]),
          " — then open http://localhost:8000",
        ]),
      ])
    );
    console.error(err);
    return;
  }

  const progress = getProgress();
  let playable = 0, played = 0;
  data.sessions.forEach((session) => {
    const games = session.games || [];
    if (games.length) {
      games.forEach((g) => {
        mount.appendChild(gameCard(g, session, progress));
        if (g.status !== "planned" && g.path) {
          playable++;
          if (progress[gameIdFromPath(g.path)]) played++;
        }
      });
    } else {
      mount.appendChild(comingSoonCard(session));
    }
  });

  const meta = document.querySelector(".hero__meta");
  if (meta) meta.textContent = `${playable} games playable` + (played ? ` · ${played} played` : "");

  const foot = document.querySelector(".site-footer");
  if (foot) {
    const authorBits = [`Made by ${AUTHOR.name}`];
    const span = el("span", { class: "site-footer__author" }, authorBits);
    AUTHOR.links.forEach((l) => {
      span.appendChild(document.createTextNode(" · "));
      span.appendChild(el("a", { href: l.href, target: "_blank", rel: "noopener" }, [`${l.label} ↗`]));
    });
    foot.appendChild(span);
  }
}

/** Session coordinate + topic, shown as an eyebrow on each card. */
function coord(session) {
  return el("span", { class: "card__coord" }, [
    el("span", { class: "s" }, ["S" + String(session.number).padStart(2, "0")]),
    " · " + session.title,
  ]);
}

function gameCard(g, session, progress) {
  const playable = g.status !== "planned" && g.path;
  const type = g.type || "";
  const card = el("article", { class: `card ${type} ${playable ? "playable" : "soon"}` });

  card.appendChild(
    el("div", { class: "card__top" }, [
      el("span", { class: "card__type" }, [TYPE_LABEL[type] || "Game"]),
      el("span", { class: "card__icon" }, [g.emoji || "🎲"]),
    ])
  );
  card.appendChild(coord(session));
  card.appendChild(el("h3", {}, [g.title]));
  card.appendChild(el("p", {}, [g.description || ""]));

  const rec = playable ? progress[gameIdFromPath(g.path)] : null;
  if (rec) {
    card.appendChild(el("p", { class: "card__stamp" }, [
      `✓ played ×${rec.plays}`,
      rec.best && rec.best.d ? ` · best ${rec.best.d}` : "",
    ]));
  }

  const foot = el("div", { class: "card__foot" });
  if (playable) foot.appendChild(el("a", { class: "btn primary", href: g.path }, ["Play →"]));
  else foot.appendChild(el("span", { class: "pill-soon" }, ["Planned"]));
  card.appendChild(foot);
  return card;
}

function comingSoonCard(session) {
  const card = el("article", { class: "card soon" });
  card.appendChild(
    el("div", { class: "card__top" }, [
      el("span", { class: "card__type" }, ["On the roadmap"]),
      el("span", { class: "card__icon" }, ["🚧"]),
    ])
  );
  card.appendChild(coord(session));
  card.appendChild(el("h3", {}, ["Game to come"]));
  card.appendChild(el("p", {}, ["A game for this session is planned — see its SPEC.md."]));
  card.appendChild(el("div", { class: "card__foot" }, [el("span", { class: "pill-soon" }, ["Planned"])]));
  return card;
}

main();
