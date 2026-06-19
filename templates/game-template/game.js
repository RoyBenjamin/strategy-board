/* New game — starter file.
   The shared helpers below are optional; import only what you use.
   Path note: ../../../ assumes sessions/session-XX-name/your-game/ (three levels deep). */

import { $, el, slider, bar, scoreColor } from "../../../assets/js/ui.js";
// import { clamp, lerp, LineChart } from "../../../assets/js/sim.js";   // for simulations
// import { runQuiz } from "../../../assets/js/quiz.js";                 // for quizzes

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
