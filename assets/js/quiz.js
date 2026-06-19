/* ============================================================
   quiz.js — reusable scenario/quiz engine.
   Feed it questions, it renders one at a time, scores answers,
   and shows explanatory feedback. Used by every session quiz.

   Usage:
     import { runQuiz } from "../../../assets/js/quiz.js";
     runQuiz(document.querySelector("#quiz"), questions, {title});

   Question shape:
     {
       prompt: "Scenario text...",
       options: ["A", "B", "C"],
       answer: 1,                 // index of the correct option
       explain: "Why B is right." // shown after answering
     }
   ============================================================ */

import { el, $ } from "./ui.js";

export function runQuiz(mount, questions, { onFinish } = {}) {
  let i = 0;
  let score = 0;
  const total = questions.length;

  function render() {
    mount.innerHTML = "";
    if (i >= total) return renderResult();

    const q = questions[i];
    const card = el("div", { class: "panel" });
    card.appendChild(el("div", { class: "note" }, [`Question ${i + 1} of ${total}`]));
    card.appendChild(el("h2", {}, [q.prompt]));

    const optsWrap = el("div");
    const buttons = q.options.map((opt, idx) =>
      el("button", { class: "q-option", onclick: () => choose(idx) }, [opt])
    );
    buttons.forEach((b) => optsWrap.appendChild(b));
    card.appendChild(optsWrap);
    mount.appendChild(card);

    function choose(idx) {
      const correct = idx === q.answer;
      if (correct) score++;
      buttons.forEach((b, bi) => {
        b.disabled = true;
        if (bi === q.answer) b.classList.add("correct");
        else if (bi === idx) b.classList.add("wrong");
      });
      const fb = el("div", { class: "feedback " + (correct ? "good" : "bad") }, [
        el("strong", {}, [correct ? "✅ Correct. " : "❌ Not quite. "]),
        document.createTextNode(q.explain || ""),
      ]);
      card.appendChild(fb);
      card.appendChild(
        el("div", { class: "center", style: "margin-top:16px" }, [
          el("button", { class: "btn primary", onclick: next }, [
            i + 1 < total ? "Next question →" : "See results →",
          ]),
        ])
      );
    }
  }

  function next() { i++; render(); }

  function renderResult() {
    const pct = Math.round((score / total) * 100);
    const verdict =
      pct >= 80 ? "🏆 Boardroom-ready." :
      pct >= 50 ? "📈 Solid — review the misses." :
                  "📚 Worth another pass through the framework.";
    mount.appendChild(
      el("div", { class: "panel center" }, [
        el("h2", {}, ["Results"]),
        el("div", { class: "score-badge", style: "margin:8px auto" }, [
          el("span", { class: "num" }, [`${score}/${total}`]),
          el("span", { class: "lbl" }, [`${pct}%`]),
        ]),
        el("p", { class: "muted" }, [verdict]),
        el("button", { class: "btn", onclick: () => { i = 0; score = 0; render(); } }, ["↺ Try again"]),
      ])
    );
    onFinish && onFinish({ score, total, pct });
  }

  render();
}
