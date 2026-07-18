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
       explain: "Why B is right.",// shown after answering
       tag: "Imitability"         // optional topic tag — when any question
     }                            // has one, results show a per-tag breakdown
   ============================================================ */

import { el, feedbackBlock, countUp, stamp } from "./ui.js";
import { mountShare, initChallenge } from "./share.js";
import { recordResult } from "./progress.js";
import { gameIdFromPath } from "./results-core.js";

const TIERS = [
  { min: 80, label: "Boardroom-ready", note: "🏆 Boardroom-ready." },
  { min: 50, label: "Solid", note: "📈 Solid — review the misses." },
  { min: 0,  label: "Another pass needed", note: "📚 Worth another pass through the framework." },
];

export function runQuiz(mount, questions, { onFinish, share } = {}) {
  if (share) initChallenge();
  let i = 0;
  let score = 0;
  const total = questions.length;
  const tags = {};   // tag -> {right, total}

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
      if (q.tag) {
        tags[q.tag] = tags[q.tag] || { right: 0, total: 0 };
        tags[q.tag].total++;
        if (correct) tags[q.tag].right++;
      }
      buttons.forEach((b, bi) => {
        b.disabled = true;
        if (bi === q.answer) b.classList.add("correct");
        else if (bi === idx) b.classList.add("wrong");
      });
      card.appendChild(feedbackBlock({
        tone: correct ? "good" : "bad",
        verdict: correct ? "✅ Correct." : "❌ Not quite.",
        why: q.explain || "",
      }));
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
    const tier = TIERS.find((t) => pct >= t.min);

    // per-tag breakdown (only when questions carry tags)
    const tagEntries = Object.entries(tags);
    let tagBlock = null;
    if (tagEntries.length) {
      const weakest = tagEntries
        .map(([t, r]) => [t, r.right / r.total])
        .sort((a, b) => a[1] - b[1])[0];
      tagBlock = el("div", { style: "margin:10px 0 4px" }, [
        el("p", { class: "note", style: "margin:0 0 4px" }, ["Breakdown by topic:"]),
        el("p", { class: "muted", style: "margin:0" }, [
          tagEntries.map(([t, r]) => `${t} ${r.right}/${r.total}`).join(" · "),
        ]),
        weakest[1] < 1
          ? el("p", { class: "muted", style: "margin:6px 0 0" }, [
              `🔎 Weakest link: ${weakest[0]} — that's the gate to re-read before class.`,
            ])
          : null,
      ]);
    }

    const scoreNum = el("span", { class: "num" }, ["0/" + total]);
    const panel = el("div", { class: "panel center" }, [
      el("h2", {}, ["Results"]),
      el("div", { class: "score-badge", style: "margin:8px auto" }, [
        scoreNum,
        el("span", { class: "lbl" }, [`${pct}%`]),
      ]),
      el("p", { class: "muted" }, [tier.note]),
      tagBlock,
      el("button", { class: "btn", onclick: () => { i = 0; score = 0; for (const k in tags) delete tags[k]; render(); } }, ["↺ Try again"]),
    ]);
    mount.appendChild(stamp(panel));
    countUp(scoreNum, score, { format: (v) => `${Math.round(v)}/${total}` });
    if (share) {
      const result = { score, max: total, label: tier.label, display: `${score}/${total}` };
      recordResult(gameIdFromPath(location.pathname), result);
      mountShare(panel, { ...share, ...result });
    }
    onFinish && onFinish({ score, total, pct, tags });
  }

  render();
}
