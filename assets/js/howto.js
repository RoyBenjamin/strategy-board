/* ============================================================
   howto.js — the shared mission strip every game mounts
   at the top of its page.

   Mission strip: the goal stays visible; steps, playing-well and
   the strategy idea sit in a collapsed "How to play" section.

   Short, scannable instructions before play, plus the strategy
   idea the game exists to teach ("advance organizer"): telling
   players what to watch for BEFORE they play is what turns a
   game run into a strategy lesson.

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

  const card = el("section", { class: "mission", style: `--type: var(${typeVar})` }, [
    el("p", { class: "mission__goal" }, [
      el("span", { class: "mission__label" }, ["🎯 Mission"]),
      el("span", { html: goal }),
    ]),
    el("details", { class: "mission__how" }, [
      el("summary", {}, ["🕹️ How to play"]),
      el("ol", { class: "mission__steps" }, steps.map((s) => el("li", { html: s }))),
      playingWell
        ? el("p", { class: "mission__note" }, [el("strong", {}, ["🏆 Playing well: "]), el("span", { html: playingWell })])
        : null,
      idea
        ? el("p", { class: "mission__note" }, [el("strong", {}, ["📚 The strategy idea: "]), el("span", { html: idea })])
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
