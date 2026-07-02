/* Price War — Session 3, competitive dynamics.
   Two firms, near-identical product, marginal cost C. Each round both set a price.
   Market share follows a logit on price (cheaper wins share); total market shrinks as
   the average price rises. Profit = (price - cost) * quantity.
   The rival follows a selectable strategy so the player can feel out move/countermove. */

import { $, el, slider, cssVar } from "../../../assets/js/ui.js";
import { clamp, LineChart } from "../../../assets/js/sim.js";
import { mountHowTo } from "../../../assets/js/howto.js";

mountHowTo({
  type: "simulation",
  goal: "Out-earn a rival who reacts to every price you set.",
  steps: [
    "Pick your <strong>rival's strategy</strong> in the panel below — each one reacts differently.",
    "Set your price with the slider (£5 cost floor) and <strong>play the round</strong>.",
    "Watch the chart: cumulative profit for you vs the rival, round by round.",
    "Play ~10 rounds, then switch rival and try the same pricing — same moves, different outcome.",
  ],
  playingWell: "You've worked out the rival's reaction rule and are choosing to cooperate or punish deliberately — not just grabbing share this round.",
  idea: "<strong>Competitive dynamics / the repeated prisoner's dilemma</strong> — your profit depends on the rival's response, so the real question isn't \"what price?\" but \"what will they do next round if I set it?\"",
});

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
let history = [];   // {you, rival, qYou, qRival, profitYou, profitRival}
let youTotal = 0, rivalTotal = 0;

const chart = new LineChart($("#chart"), {
  series: [
    { name: "You", color: cssVar("--quiz") || "#2d4bc4" },
    { name: "Rival", color: cssVar("--simulation") || "#c8431f" },
  ],
});

const getPrice = slider($("#priceSlider"), {
  label: "💷 Your price", min: PMIN, max: PMAX, value: 12, step: 0.5, suffix: " £",
});

// opponent picker
const picker = $("#opponentPicker");
Object.entries(OPPONENTS).forEach(([key, o]) => {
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
    b.classList.toggle("primary", Object.keys(OPPONENTS)[i] === opponentKey);
  });
  $("#opponentDesc").textContent = OPPONENTS[opponentKey].desc;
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
  const pRival = clamp(OPPONENTS[opponentKey].move(history), COST, PMAX);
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
}

function reset() {
  history = []; youTotal = 0; rivalTotal = 0;
  chart.reset();
  $("#youTotal").textContent = "0";
  $("#rivalTotal").textContent = "0";
  $("#roundInfo").textContent = "";
}

$("#playBtn").addEventListener("click", playRound);
$("#resetBtn").addEventListener("click", reset);

syncPicker();
reset();
