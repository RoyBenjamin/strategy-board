/* Price War — Session 3, competitive dynamics.
   Two firms, near-identical product, marginal cost C. Each round both set a price.
   Market share follows a logit on price (cheaper wins share); total market shrinks as
   the average price rises. Profit = (price - cost) * quantity.
   The rival follows a selectable strategy so the player can feel out move/countermove. */

import { $, el, slider, cssVar, feedbackBlock, stamp } from "../../../assets/js/ui.js";
import { clamp, LineChart } from "../../../assets/js/sim.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { mountByline } from "../../../assets/js/byline.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

mountHowTo({
  type: "simulation",
  goal: "Out-earn a rival who reacts to every price you set — then prove you can read one blind.",
  steps: [
    "Pick your <strong>rival's strategy</strong> in the panel below — each one reacts differently.",
    "Set your price with the slider (£5 cost floor) and <strong>play the round</strong>.",
    "Watch the chart: cumulative profit for you vs the rival, round by round.",
    "Then take the <strong>🎲 Mystery rival</strong> challenge: probe with deliberate price moves, and identify its hidden reaction rule.",
  ],
  playingWell: "In mystery mode you design probes — cooperate, then undercut once, then forgive — and the responses tell you who you're facing before round six.",
  idea: "<strong>Competitive dynamics / the repeated prisoner's dilemma</strong> — your profit depends on the rival's response, so the real question isn't \"what price?\" but \"what will they do next round if I set it?\"",
});

initChallenge();
mountByline();

const COST = 5;        // marginal cost (£)
const PMIN = 5, PMAX = 20;
const K = 0.6;         // price sensitivity of share
const M0 = 140, MSLOPE = 5;   // total market size = M0 - MSLOPE * avgPrice

const HIGH = 16;       // a "cooperative" / monopoly-ish price the AIs aim for

const OPPONENTS = {
  titfortat: {
    name: "Tit-for-tat", emoji: "🤝",
    desc: "Opens cooperatively high, then mirrors your previous price. Reward cooperation and it cooperates; undercut it and it punishes — then forgives.",
    move: (h) => (h.length ? h[h.length - 1].you : HIGH),
  },
  cutthroat: {
    name: "Cutthroat", emoji: "🩸",
    desc: "Always undercuts your last price by £1 (down to cost). Racing to the bottom — matching it destroys both margins.",
    move: (h) => (h.length ? clamp(h[h.length - 1].you - 1, COST, PMAX) : PMAX - 1),
  },
  collusive: {
    name: "Gentleman", emoji: "🎩",
    desc: "Holds a high price no matter what. Easy to exploit by undercutting — but should you? (What happens when everyone thinks that way?)",
    move: () => HIGH,
  },
  grim: {
    name: "Grim trigger", emoji: "💣",
    desc: "Cooperates high until the first time you undercut it — then prices at cost forever. One betrayal ends the peace.",
    move: (h) => {
      const betrayed = h.some((r) => r.you < r.rival - 0.5);
      return betrayed ? COST : HIGH;
    },
  },
};

let opponentKey = "titfortat";
let mysteryKey = null;      // the hidden strategy when playing the mystery rival
let mysteryGuessed = false;
let history = [];   // {you, rival, qYou, qRival, profitYou, profitRival}
let youTotal = 0, rivalTotal = 0;

const MYSTERY = "mystery";
const MIN_PROBE_ROUNDS = 4;

/** the strategy actually driving the rival this game */
function activeStrategy() {
  return opponentKey === MYSTERY ? OPPONENTS[mysteryKey] : OPPONENTS[opponentKey];
}

const chart = new LineChart($("#chart"), {
  series: [
    { name: "You", color: cssVar("--quiz") || "#2d4bc4" },
    { name: "Rival", color: cssVar("--simulation") || "#c8431f" },
  ],
});

const getPrice = slider($("#priceSlider"), {
  label: "💷 Your price", min: PMIN, max: PMAX, value: 12, step: 0.5, suffix: " £",
});

// opponent picker (the four known strategies + the mystery challenge)
const picker = $("#opponentPicker");
const PICKS = [...Object.entries(OPPONENTS), [MYSTERY, { name: "Mystery rival", emoji: "🎲" }]];
PICKS.forEach(([key, o]) => {
  picker.appendChild(
    el("button", {
      class: "btn" + (key === opponentKey ? " primary" : ""),
      style: "margin:4px",
      onclick: () => { opponentKey = key; reset(); syncPicker(); },
    }, [`${o.emoji} ${o.name}`])
  );
});
function syncPicker() {
  [...picker.children].forEach((b, i) => {
    b.classList.toggle("primary", PICKS[i][0] === opponentKey);
  });
  $("#opponentDesc").textContent = opponentKey === MYSTERY
    ? (mysteryGuessed
        ? `Revealed: ${activeStrategy().emoji} ${activeStrategy().name}. ${activeStrategy().desc}`
        : `Reaction rule hidden. Design probing moves — cooperate high, undercut once, forgive — and watch how it answers. After ${MIN_PROBE_ROUNDS} rounds you can name it.`)
    : OPPONENTS[opponentKey].desc;
  renderGuess();
}

/* ---- mystery-rival identification ---- */
function renderGuess() {
  const area = $("#guessArea");
  if (opponentKey === MYSTERY && mysteryGuessed) return;  // keep the reveal on screen
  area.innerHTML = "";
  if (opponentKey !== MYSTERY) return;
  if (history.length < MIN_PROBE_ROUNDS) {
    area.appendChild(el("p", { class: "note" },
      [`🔎 Identify the rival after round ${MIN_PROBE_ROUNDS} — ${Math.max(0, MIN_PROBE_ROUNDS - history.length)} more round(s) of probing to go.`]));
    return;
  }
  area.appendChild(el("p", { class: "note", style: "margin:0 0 6px" },
    ["🔎 You've seen enough reactions. Who are you playing?"]));
  Object.entries(OPPONENTS).forEach(([key, o]) => {
    area.appendChild(el("button", { class: "btn", style: "margin:4px", onclick: () => guess(key) },
      [`${o.emoji} ${o.name}`]));
  });
}

function guess(key) {
  mysteryGuessed = true;
  const truth = OPPONENTS[mysteryKey];
  const right = key === mysteryKey;
  const area = $("#guessArea");
  area.innerHTML = "";
  const label = right ? `Identified ${truth.name} in ${history.length} rounds` : "Misread the rival";
  area.appendChild(stamp(feedbackBlock({
    tone: right ? "good" : "bad",
    verdict: right ? `✅ <strong>Identified — ${truth.emoji} ${truth.name}.</strong>` : `❌ <strong>It was ${truth.emoji} ${truth.name}.</strong>`,
    why:
      (right ? "You read the reaction function from behaviour alone — " : "Compare the rounds where you undercut with what came next — ") +
      "this is the session's real skill: predicting a competitor's response (the AMC logic — is the rival aware, motivated and capable of hitting back?) before you commit to a move. " +
      "Keep playing: the rival is now revealed, so test how you'd price against it knowingly.",
  })));
  const result = { score: right ? Math.max(1, 100 - history.length) : 0, label, display: right ? `in ${history.length} rounds` : "misread" };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare(area, { emoji: "⚔️", title: "Price War — Mystery rival", ...result });
  syncPicker();
}

function shares(pYou, pRival) {
  const eYou = Math.exp(-K * pYou);
  const eRival = Math.exp(-K * pRival);
  const sYou = eYou / (eYou + eRival);
  const market = Math.max(0, M0 - MSLOPE * ((pYou + pRival) / 2));
  return { qYou: market * sYou, qRival: market * (1 - sYou) };
}

function playRound() {
  const pYou = getPrice();
  const pRival = clamp(activeStrategy().move(history), COST, PMAX);
  const { qYou, qRival } = shares(pYou, pRival);
  const profitYou = (pYou - COST) * qYou;
  const profitRival = (pRival - COST) * qRival;

  history.push({ you: pYou, rival: pRival, profitYou, profitRival });
  youTotal += profitYou;
  rivalTotal += profitRival;

  chart.push([youTotal, rivalTotal]);
  $("#youTotal").textContent = Math.round(youTotal);
  $("#rivalTotal").textContent = Math.round(rivalTotal);

  const lead = youTotal > rivalTotal ? "You're ahead" : youTotal < rivalTotal ? "Rival's ahead" : "Dead heat";
  $("#roundInfo").textContent =
    `Round ${history.length}: you £${pYou.toFixed(1)} vs rival £${pRival.toFixed(1)} · ` +
    `round profit £${Math.round(profitYou)} vs £${Math.round(profitRival)} · ${lead}.`;
  renderGuess();
}

function reset() {
  history = []; youTotal = 0; rivalTotal = 0;
  mysteryGuessed = false;
  const keys = Object.keys(OPPONENTS);
  mysteryKey = keys[Math.floor(Math.random() * keys.length)];
  chart.reset();
  $("#youTotal").textContent = "0";
  $("#rivalTotal").textContent = "0";
  $("#roundInfo").textContent = "";
  renderGuess();
}

$("#playBtn").addEventListener("click", playRound);
$("#resetBtn").addEventListener("click", reset);

syncPicker();
reset();
