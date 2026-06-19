/* ============================================================
   hub.js — renders the landing page from games.json.
   Add a game = add an entry to games.json. No HTML editing.
   ============================================================ */

import { el } from "./ui.js";

const TYPE_LABEL = { simulation: "Simulation", framework: "Framework", quiz: "Quiz", soon: "Coming soon" };

async function main() {
  const mount = document.querySelector("#hub");
  let data;
  try {
    const res = await fetch("games.json");
    data = await res.json();
  } catch (err) {
    mount.appendChild(
      el("div", { class: "panel" }, [
        el("h2", {}, ["⚠️ Couldn't load games.json"]),
        el("p", { class: "muted" }, [
          "If you opened this file directly (file://), your browser may block fetch. ",
          "Run a local server instead — e.g. ",
          el("span", { class: "kbd" }, ["python3 -m http.server"]),
          " — then open http://localhost:8000",
        ]),
      ])
    );
    console.error(err);
    return;
  }

  data.sessions.forEach((session) => {
    const group = el("section", { class: "session-group" });
    group.appendChild(el("h2", {}, [`Session ${session.number} · ${session.title}`]));

    const cards = el("div", { class: "cards" });
    (session.games || []).forEach((g) => cards.appendChild(gameCard(g)));
    if (!session.games || session.games.length === 0) {
      cards.appendChild(comingSoonCard(session));
    }
    group.appendChild(cards);
    mount.appendChild(group);
  });
}

function gameCard(g) {
  const playable = g.status !== "planned" && g.path;
  const card = el("div", { class: "card " + (playable ? "playable" : "soon") });
  card.appendChild(el("div", { class: "emoji" }, [g.emoji || "🎲"]));
  card.appendChild(el("h3", {}, [g.title]));
  card.appendChild(el("p", {}, [g.description || ""]));

  const tag = el("span", { class: "tag " + (g.type || "soon") }, [TYPE_LABEL[g.type] || "Game"]);
  const foot = el("div", { class: "foot" }, [tag]);
  if (playable) {
    foot.appendChild(el("a", { class: "btn primary", href: g.path }, ["Play ▶"]));
  } else {
    foot.appendChild(el("span", { class: "tag soon" }, ["Planned"]));
  }
  card.appendChild(foot);
  return card;
}

function comingSoonCard(session) {
  const card = el("div", { class: "card soon" });
  card.appendChild(el("div", { class: "emoji" }, ["🚧"]));
  card.appendChild(el("h3", {}, ["Game coming soon"]));
  card.appendChild(el("p", {}, [`A game for "${session.title}" is on the roadmap.`]));
  card.appendChild(el("div", { class: "foot" }, [el("span", { class: "tag soon" }, ["Planned"])]));
  return card;
}

main();
