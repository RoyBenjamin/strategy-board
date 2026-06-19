/* ============================================================
   hub.js — renders "the board" from games.json.
   Each session is a coordinate row (S2 … S10); each game is a
   type-coded play card. Add a game = add an entry to games.json.
   ============================================================ */

import { el } from "./ui.js";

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

  data.sessions.forEach((session) => {
    const coord = el("div", { class: "session__coord" }, [
      el("span", { class: "s" }, ["S"]),
      String(session.number).padStart(2, "0"),
    ]);

    const plays = el("div", { class: "session__plays" });
    const games = session.games || [];
    if (games.length) games.forEach((g) => plays.appendChild(gameCard(g)));
    else plays.appendChild(comingSoonCard(session));

    const body = el("div", {}, [
      el("h3", { class: "session__title" }, [session.title]),
      plays,
    ]);

    mount.appendChild(el("section", { class: "session" }, [coord, body]));
  });
}

function gameCard(g) {
  const playable = g.status !== "planned" && g.path;
  const type = g.type || "";
  const card = el("article", { class: `card ${type} ${playable ? "playable" : "soon"}` });

  card.appendChild(
    el("div", { class: "card__top" }, [
      el("span", { class: "card__type" }, [TYPE_LABEL[type] || "Game"]),
      el("span", { class: "card__icon" }, [g.emoji || "🎲"]),
    ])
  );
  card.appendChild(el("h3", {}, [g.title]));
  card.appendChild(el("p", {}, [g.description || ""]));

  const foot = el("div", { class: "card__foot" });
  if (playable) {
    foot.appendChild(el("a", { class: "btn primary", href: g.path }, ["Play →"]));
  } else {
    foot.appendChild(el("span", { class: "pill-soon" }, ["Planned"]));
  }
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
  card.appendChild(el("h3", {}, ["Game to come"]));
  card.appendChild(el("p", {}, [`A game for "${session.title}" is planned — see its SPEC.md.`]));
  card.appendChild(el("div", { class: "card__foot" }, [el("span", { class: "pill-soon" }, ["Planned"])]));
  return card;
}

main();
