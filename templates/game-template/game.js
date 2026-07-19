/* New game — starter file.
   The shared helpers below are optional; import only what you use.
   Path note: ../../../ assumes sessions/session-XX-name/your-game/ (three levels deep). */

import { $, el, slider, bar, scoreColor } from "../../../assets/js/ui.js";
// import { feedbackBlock, countUp, stamp } from "../../../assets/js/ui.js"; // compressed move/answer feedback
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";
import { mountByline } from "../../../assets/js/byline.js";
// import { clamp, lerp, LineChart } from "../../../assets/js/sim.js";   // for simulations
// import { runQuiz } from "../../../assets/js/quiz.js";                 // for quizzes

// Every game opens with a mission strip: the goal is always visible; steps,
// what good play looks like, and the strategy idea sit in a collapsed
// "How to play" details so returning players aren't re-reading a wall of text.
mountHowTo({
  type: "framework", // framework | simulation | quiz — sets the accent colour
  goal: "One line: what the player is trying to do.",
  steps: [
    "First thing the player does.",
    "Second thing — inline keys look like <span class='kbd'>Space</span>.",
    "What to watch while playing.",
  ],
  playingWell: "One line describing what good play looks like.",
  idea: "<strong>Framework name</strong> — the single strategic insight this game teaches.",
});

// Shows a dismissible banner if this page was opened via a classmate's
// challenge link (URL hash #c=...). No-ops otherwise.
initChallenge();

mountByline();

const app = $("#app");

// --- Example: a single slider that updates a score badge. Delete and build your own. ---
app.appendChild(el("div", { class: "score-badge", id: "badge" }, [
  el("span", { class: "num", id: "num" }, ["50"]),
  el("span", { class: "lbl" }, ["Score"]),
]));

const read = slider(app, {
  label: "Example input",
  min: 0, max: 100, value: 50,
  onInput: (v) => {
    $("#num").textContent = v;
    $("#num").style.color = scoreColor(v);
  },
});

// At your end screen: record the run + offer a challenge link.
// const result = { score, max: MAX, label: "Verdict label", display: `${score}/${MAX}` };
// recordResult(gameIdFromPath(location.pathname), result);
// mountShare($("#feedback"), { emoji: "🎲", title: "Your Game", ...result });
