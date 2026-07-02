/* ============================================================
   howto.js — the shared "How to play" card every game mounts
   at the top of its page.

   Short, scannable instructions before play, plus the strategy
   idea the game exists to teach ("advance organizer"): telling
   players what to watch for BEFORE they play is what turns an
   arcade run into a strategy lesson.

     import { mountHowTo } from "../../../assets/js/howto.js";
     mountHowTo({
       type:  "simulation",              // framework | simulation | quiz → accent colour
       goal:  "One line: what you're trying to do.",
       steps: ["Do this", "Then this — <span class='kbd'>Space</span> works"],
       playingWell: "What good play looks like (one line).",
       idea:  "Framework name — the single strategic insight to watch for.",
     });

   Steps accept inline HTML (for .kbd hints). The card inserts
   itself right after the .topbar; pass {mount} to place it
   elsewhere.
   ============================================================ */

import { el } from "./ui.js";

export function mountHowTo({ type = "", goal = "", steps = [], playingWell = "", idea = "", mount = null } = {}) {
  const typeVar =
    type === "framework" ? "--framework" :
    type === "quiz" ? "--quiz" :
    "--simulation";

  const card = el("section", { class: "panel howto", style: `--type: var(${typeVar})` }, [
    el("div", { class: "howto__head" }, [
      el("span", { class: "eyebrow howto__eyebrow" }, ["🕹️ How to play"]),
      el("h2", { class: "howto__goal" }, [goal]),
    ]),
    el("ol", { class: "howto__steps" }, steps.map((s) => el("li", { html: s }))),
    el("div", { class: "howto__foot" }, [
      playingWell
        ? el("p", { class: "howto__note" }, [
            el("strong", {}, ["🏆 Playing well: "]),
            el("span", { html: playingWell }),
          ])
        : null,
      idea
        ? el("p", { class: "howto__note" }, [
            el("strong", {}, ["📚 The strategy idea: "]),
            el("span", { html: idea }),
          ])
        : null,
    ]),
  ]);

  if (mount) {
    mount.appendChild(card);
  } else {
    const topbar = document.querySelector(".topbar");
    if (topbar) topbar.insertAdjacentElement("afterend", card);
    else document.body.prepend(card);
  }
  return card;
}
