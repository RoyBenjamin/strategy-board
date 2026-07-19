/* ============================================================
   byline.js — the author byline every page carries.
   ONE place to change the links (the hub footer imports AUTHOR;
   game pages call mountByline()). Add Substack here when it has
   posts.
   ============================================================ */

import { el } from "./ui.js";

export const AUTHOR = {
  name: "Roy Benjamin",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/roy-b/" },
    { label: "GitHub", href: "https://github.com/RoyBenjamin/strategy-board" },
  ],
};

/** Append the quiet author footer to the page. */
export function mountByline() {
  const foot = el("footer", { class: "byline" }, [
    el("span", {}, [`Made by ${AUTHOR.name}`]),
    ...AUTHOR.links.map((l) =>
      el("a", { href: l.href, target: "_blank", rel: "noopener" }, [`${l.label} ↗`])
    ),
  ]);
  (document.querySelector("body > .wrap") || document.body).appendChild(foot);
  return foot;
}
