/* 🏗️ Portfolio Architect — Session 6, vertical integration & diversification.

   Eight candidate deals for a premium confectionery parent (Ferrero-like).
   For each deal the player answers the two tests that decide corporate scope:
     1. Better-off test — does the parent add value to the business (or vice versa)?
     2. Ownership test  — must you OWN it to capture that value, or does a
        partnership / plain market contract capture it more cheaply?
   The tests then dictate the action (acquire / partner / walk); scoring rewards
   correct diagnosis over lucky verdicts. Acquired and partnered businesses land
   on a mini BCG grid so the final review can talk portfolio balance.            */

import { $, el, feedbackBlock, stamp } from "../../../assets/js/ui.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { mountByline } from "../../../assets/js/byline.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

mountHowTo({
  type: "framework",
  goal: "Approve only the deals the two tests approve — and own only what you must.",
  steps: [
    "Read each deal's <strong>evidence</strong> — the answer is in there, not in the pitch.",
    "Answer the <strong>better-off test</strong>: does the parent genuinely add value here?",
    "Answer the <strong>ownership test</strong>: is full ownership needed to capture that value?",
    "Choose <strong>Acquire</strong>, <strong>Partner</strong> or <strong>Walk away</strong> — the two tests should dictate it.",
  ],
  playingWell: "Your action always follows from your test answers — you walk from growth stories that fail the tests, and you don't pay acquisition prices for value a contract would capture.",
  idea: "The <strong>better-off + ownership tests</strong> — diversification and vertical integration create value only when the parent adds something real AND ownership (not a contract) is needed to capture it.",
});
initChallenge();
mountByline();

/* ---------- deals ---------- */
/* betterOff: expert answer to test 1. ownership: 'own' | 'partner' | 'market'.
   action is derived: !betterOff → walk; own → acquire; partner → partner.
   bcg: where the business sits if brought into the portfolio.                  */

const DEALS = [
  {
    emoji: "🌰", name: "Anatolian hazelnut supplier network", tag: "Vertical integration · backward",
    pitch: "The largest grower-consolidator in the region that produces 70% of the world's hazelnuts.",
    evidence: [
      "Hazelnuts are the key input in your two best-selling product lines.",
      "Three consolidators control most supply; spot prices swung ±40% over five years.",
      "Two long-term supply contracts have already collapsed mid-term — growers side-sell in price spikes.",
      "Nut quality directly drives your premium positioning; defects are found only after roasting.",
    ],
    betterOff: true, ownership: "own",
    explain: "This is Ferrero's actual playbook. The supplier market is FAILING: concentrated supply, hold-up risk, contracts that don't hold, and quality you can only verify inside the operation. When the market for an input fails like this, backward integration is what captures the value — a contract has already been tried and can't.",
    bcg: { growth: "lo", share: "hi", label: "🌰 Hazelnut supply", role: "steady cash / input security" },
  },
  {
    emoji: "🍪", name: "Struggling heritage biscuit maker", tag: "Related diversification",
    pitch: "A beloved 90-year-old brand, available at a distressed price after years of mismanagement.",
    evidence: [
      "Brand awareness rivals yours; distribution reaches only a third of your shelf network.",
      "Its costs run ~15% above category norms — mostly procurement and logistics you already do at scale.",
      "You have successfully turned around two similar heritage brands in the last decade.",
      "The category is flat but stable and cash-generative for the leaders.",
    ],
    betterOff: true, ownership: "own",
    explain: "The parent demonstrably adds value: your distribution, procurement scale and a proven turnaround playbook fix exactly what's broken. And the fix requires running the business — integrating logistics and procurement — which no arm's-length contract can do. Both tests pass: acquire.",
    bcg: { growth: "lo", share: "hi", label: "🍪 Biscuits", role: "cash cow once fixed" },
  },
  {
    emoji: "🛒", name: "National supermarket chain", tag: "Vertical integration · forward",
    pitch: "Own the shelf: guaranteed placement for every Velluto brand, and margin from everyone else's products too.",
    evidence: [
      "Your products occupy about 12% of its confectionery shelf — the rest is other people's business.",
      "Grocery retail runs 2–3% margins with brutal operational intensity; you have zero retail capability.",
      "Rival retailers privately signal they would delist or demote your brands if you owned a competitor.",
      "You currently get good shelf placement through ordinary trade terms.",
    ],
    betterOff: false, ownership: "market",
    explain: "Forward integration fails the better-off test twice: you add nothing to a low-margin retail operator (no capability), and owning one channel poisons the others — channel conflict would cost more shelf than it secures. The market for shelf space works fine; keep buying it.",
  },
  {
    emoji: "🧋", name: "Fast-growing bubble-tea chain", tag: "Unrelated diversification",
    pitch: "400 stores, 60% annual growth. The bankers' deck calls it 'a natural consumer-lifestyle adjacency'.",
    evidence: [
      "Food-service economics: real estate, store staff, franchising — none of which you operate.",
      "No overlap in supply chain, channels or brands; 'both are consumed by humans' is the strongest link.",
      "The category is hot — which is exactly why the price assumes the growth continues.",
      "Your managers would be learning the industry from the incumbents they compete with.",
    ],
    betterOff: false, ownership: "market",
    explain: "Growth is not synergy. The better-off test asks what YOU add — and here the honest answer is capital, which any investor can supply. Buying growth you can't parent is di-worse-ification: this is the Vista Outdoor trap, where an exciting category hides the absence of any parenting advantage.",
  },
  {
    emoji: "🧪", name: "Sugar-reduction technology startup", tag: "Capability alliance",
    pitch: "A lab whose sweetener tech cuts sugar 40% with no taste loss — potentially transformative for your whole range.",
    evidence: [
      "Sugar regulation and taxes are tightening across your main markets.",
      "The tech is promising but unproven at industrial scale.",
      "The founding scientists have turned down acquisition talks before; retention after a takeover is doubtful.",
      "The startup offers co-development with category exclusivity for confectionery.",
    ],
    betterOff: true, ownership: "partner",
    explain: "Real value on both sides — your scale proves their tech, their tech future-proofs your range. But ownership would destroy the very asset you're buying (the scientists walk) and you'd be paying acquisition prices for unproven science. An exclusive co-development alliance captures the value at a fraction of the risk. Ally when value is uncertain and the asset is people.",
    bcg: { growth: "hi", share: "lo", label: "🧪 Sugar-tech (alliance)", role: "option on the future", partner: true },
  },
  {
    emoji: "☕", name: "Premium coffee brand", tag: "Related diversification",
    pitch: "A cult single-origin coffee brand growing 25% a year, strong in exactly the gifting occasions you own.",
    evidence: [
      "Same premium-gifting shelf, same buyers, same seasonal peaks as your chocolate.",
      "Your distribution would roughly double its addressable market overnight.",
      "Cocoa and coffee share sourcing geographies and logistics you already run.",
      "The founder wants a full exit — no earn-out, no partnership structure on offer.",
    ],
    betterOff: true, ownership: "own",
    explain: "A textbook related diversification: the parent adds distribution, procurement and category management the brand cannot get elsewhere, and capturing those synergies means integrating operations — plus the seller offers no partial route anyway. Passes both tests: acquire, and let your cash cows fund its growth.",
    bcg: { growth: "hi", share: "lo", label: "☕ Coffee", role: "star in the making — needs cash" },
  },
  {
    emoji: "📦", name: "Flexible-packaging film plant", tag: "Vertical integration · backward",
    pitch: "Secure your packaging supply and 'capture the supplier's margin' — 8% of your cost base flows through films like these.",
    evidence: [
      "Dozens of qualified packaging suppliers compete for your volume every year.",
      "Switching suppliers takes weeks and happens routinely across the industry.",
      "The plant's technology is standard; its margins are already thin.",
      "Owning it would commit you to running a capital-intensive plant at full utilisation.",
    ],
    betterOff: false, ownership: "market",
    explain: "The mirror image of the hazelnut deal — and the point of the pairing. Packaging supply is a WORKING market: many suppliers, easy switching, no hold-up, no quality opacity. Integration would swap competitive market discipline for a captive plant you must keep busy. 'Capturing the supplier's margin' means capturing the supplier's problems.",
  },
  {
    emoji: "🚚", name: "Cold-chain logistics operator (SE Asia)", tag: "Vehicle for market entry",
    pitch: "Best-in-class refrigerated distribution across a region where your chocolate currently melts before it sells.",
    evidence: [
      "Tropical last-mile failures are the #1 blocker on your regional expansion.",
      "The operator is excellent — partly because it serves many manufacturers, including your rivals.",
      "Owning it would trigger rival clients to leave, gutting its economics (and its density-based costs).",
      "A 10-year exclusive-capacity agreement with joint investment in packaging tech is on the table.",
    ],
    betterOff: true, ownership: "partner",
    explain: "Value clearly exists — you need the cold chain. But the ownership test fails: the operator's excellence depends on serving many clients, so owning it would destroy the very density that makes it good. The 10-year exclusive contract captures everything you actually need. Own the bottleneck only when owning doesn't break it.",
    bcg: { growth: "hi", share: "lo", label: "🚚 Cold chain (contract)", role: "expansion enabler", partner: true },
  },
];

/* ---------- state ---------- */

let idx = 0, score = 0;
let t1 = null, t2 = null;   // player's test answers for the current deal
const portfolio = [];       // {deal, action}
const MAXPTS = DEALS.length * 4;

/* ---------- rendering ---------- */

const OWN_OPTS = [
  { key: "own", label: "Yes — only full ownership captures it" },
  { key: "partner", label: "No — a partnership or long-term contract captures it" },
  { key: "market", label: "No — the ordinary market already works fine" },
];
const ACTIONS = [
  { key: "acquire", label: "💰 Acquire", cls: "btn primary" },
  { key: "partner", label: "🤝 Partner / contract", cls: "btn" },
  { key: "walk", label: "🚶 Walk away", cls: "btn ghost" },
];

function renderDeal() {
  const d = DEALS[idx];
  t1 = null; t2 = null;
  $("#feedback").innerHTML = "";
  $("#acts").innerHTML = "";
  $("#progress").textContent = `Deal ${idx + 1} of ${DEALS.length}`;

  const box = $("#deal");
  box.innerHTML = "";
  box.appendChild(el("span", { class: "deal__tag" }, [d.tag]));
  box.appendChild(el("h3", {}, [`${d.emoji} ${d.name}`]));
  box.appendChild(el("p", { class: "muted", style: "margin:0 0 4px" }, [`“${d.pitch}”`]));
  box.appendChild(el("ul", { class: "evidence" }, d.evidence.map((e) => el("li", {}, [e]))));

  const q1 = el("div", { class: "testq" }, [el("h4", {}, ["1️⃣ Better-off test — does Velluto make this business (or itself) genuinely better off?"])]);
  const q1btns = [
    el("button", { class: "q-option", onclick: () => pick(1, true, q1btns, 0) }, ["Yes — the parent adds real value"]),
    el("button", { class: "q-option", onclick: () => pick(1, false, q1btns, 1) }, ["No — this is capital plus a story"]),
  ];
  q1btns.forEach((b) => q1.appendChild(b));
  box.appendChild(q1);

  const q2 = el("div", { class: "testq" }, [el("h4", {}, ["2️⃣ Ownership test — is full ownership needed to capture that value?"])]);
  const q2btns = OWN_OPTS.map((o, i) =>
    el("button", { class: "q-option", onclick: () => pick(2, o.key, q2btns, i) }, [o.label]));
  q2btns.forEach((b) => q2.appendChild(b));
  box.appendChild(q2);

  const act = el("div", { class: "actrow", id: "actionRow" },
    ACTIONS.map((a) => el("button", { class: a.cls, disabled: "true", onclick: () => decide(a.key) }, [a.label])));
  box.appendChild(el("div", { class: "testq" }, [el("h4", {}, ["3️⃣ Your decision"]), act]));
}

function pick(which, val, btns, i) {
  if (which === 1) t1 = val; else t2 = val;
  btns.forEach((b, bi) => b.classList.toggle("sel", bi === i));
  btns.forEach((b) => { b.style.borderColor = ""; });
  btns[i].style.borderColor = "var(--ink)";
  if (t1 !== null && t2 !== null) {
    $("#actionRow").querySelectorAll("button").forEach((b) => (b.disabled = false));
  }
}

function expertAction(d) {
  return !d.betterOff ? "walk" : d.ownership === "own" ? "acquire" : "partner";
}

function decide(action) {
  const d = DEALS[idx];
  const right = expertAction(d);
  let pts = 0;
  const marks = [];
  if (t1 === d.betterOff) { pts++; marks.push("✅ better-off test read correctly"); }
  else marks.push("❌ better-off test misread");
  if (t2 === d.ownership) { pts++; marks.push("✅ ownership test read correctly"); }
  else marks.push(`❌ ownership test misread (expert: ${OWN_OPTS.find((o) => o.key === d.ownership).label.toLowerCase()})`);
  if (action === right) { pts += 2; marks.push("✅ decision matches the tests"); }
  else marks.push(`❌ decision contradicts the tests (expert: ${ACTIONS.find((a) => a.key === right).label})`);
  score += pts;

  portfolio.push({ deal: d, action });
  renderBcg();

  const consistent = action === (!t1 ? "walk" : t2 === "own" ? "acquire" : t2 === "partner" ? "partner" : "walk");
  const cls = pts >= 3 ? "good" : pts >= 2 ? "flat" : "bad";
  $("#feedback").innerHTML = "";
  $("#feedback").appendChild(feedbackBlock({
    tone: cls,
    verdict: `<strong>${pts}/4 points</strong> — ${marks.join(" · ")}.` +
      (!consistent ? `<br>⚠️ Your decision didn't follow from your own test answers — the tests exist precisely to make the decision for you.` : ""),
    why: `<strong>The expert read:</strong> ${d.explain}`,
  }));
  $("#scoreline").textContent = `Score ${score} / ${(idx + 1) * 4}`;

  $("#deal").querySelectorAll("button").forEach((b) => (b.disabled = true));
  const last = idx >= DEALS.length - 1;
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => (last ? finish() : next()) },
    [last ? "Portfolio review ▶" : "Next deal ▶"]));
}

function next() { idx++; renderDeal(); }

/* ---------- portfolio view ---------- */

function renderBcg() {
  const grid = $("#bcg");
  grid.innerHTML = "";
  const cells = {
    "hi-hi": el("div", { class: "bcg__cell" }, [el("h5", {}, ["⭐ Stars"])]),
    "hi-lo": el("div", { class: "bcg__cell" }, [el("h5", {}, ["❓ Question marks"])]),
    "lo-hi": el("div", { class: "bcg__cell" }, [el("h5", {}, ["🐄 Cash cows"])]),
    "lo-lo": el("div", { class: "bcg__cell" }, [el("h5", {}, ["🐕 Dogs"])]),
  };
  portfolio.forEach(({ deal, action }) => {
    if (action === "walk" || !deal.bcg) {
      if (action !== "walk" && !deal.bcg) {
        // acquired/partnered something with no strategic home → it's a dog
        cells["lo-lo"].appendChild(el("div", { class: "bcg__item" }, [`${deal.emoji} ${deal.name.split(" ").slice(0, 3).join(" ")} — no parenting fit`]));
      }
      return;
    }
    const key = `${deal.bcg.growth}-${deal.bcg.share}`;
    cells[key].appendChild(el("div", { class: "bcg__item" + (action === "partner" ? " partner" : "") },
      [`${deal.bcg.label} — ${deal.bcg.role}${action === "partner" && !deal.bcg.partner ? " (via partnership)" : ""}`]));
  });
  ["hi-hi", "hi-lo", "lo-hi", "lo-lo"].forEach((k) => grid.appendChild(cells[k]));
}

function finish() {
  const pct = Math.round((score / MAXPTS) * 100);
  const owned = portfolio.filter((p) => p.action === "acquire");
  const junk = portfolio.filter((p) => p.action !== "walk" && !p.deal.bcg).length;
  const missed = portfolio.filter((p) => p.action === "walk" && expertAction(p.deal) === "acquire").length;

  let verdict;
  if (pct >= 80 && junk === 0) {
    verdict = `🏆 <strong>Disciplined portfolio architect.</strong> You let the tests make the decisions: ` +
      `you own what only ownership captures, partner where contracts suffice, and the growth stories that ` +
      `failed the better-off test stayed on the bankers' slides. This portfolio has a reason to exist as a group.`;
  } else if (junk >= 2 || pct < 45) {
    verdict = `💸 <strong>Conglomerate discount incoming.</strong> ${junk ? `You bought ${junk} business${junk > 1 ? "es" : ""} the parent can't make better off — that's sprawl, not strategy. ` : ""}` +
      `When the collection of businesses has no parenting logic, the market prices the group below the sum ` +
      `of its parts — Vista Outdoor's shareholders can tell you how that ends.`;
  } else {
    verdict = `➖ <strong>Mixed record.</strong> Some disciplined calls, some test misreads` +
      (missed ? `, and ${missed} deal${missed > 1 ? "s" : ""} walked away from that the tests actually approved — discipline cuts both ways` : "") +
      `. Replay and try answering the two tests before letting yourself feel anything about the pitch.`;
  }

  $("#deal").innerHTML = "";
  $("#deal").appendChild(el("h3", {}, ["📊 Portfolio review"]));
  $("#deal").appendChild(el("p", { class: "muted", html:
    `Final score <strong>${score}/${MAXPTS}</strong> (${pct}%) · acquired ${owned.length}, ` +
    `partnered ${portfolio.filter((p) => p.action === "partner").length}, walked ${portfolio.filter((p) => p.action === "walk").length}.` }));
  $("#feedback").innerHTML = "";
  $("#feedback").appendChild(el("div", { class: "feedback " + (pct >= 80 ? "good" : pct >= 45 ? "flat" : "bad"), html: verdict +
    `<br><br>💡 The balance to notice on the grid: cash cows (hazelnuts, biscuits) fund the coffee star, ` +
    `alliances hold the risky options open — and nothing sits in the grid without a parenting reason.` }));
  const label = pct >= 80 && junk === 0 ? "Disciplined portfolio architect"
    : junk >= 2 || pct < 45 ? "Conglomerate discount incoming" : "Mixed record";
  stamp($("#feedback").lastChild);
  const result = { score, max: MAXPTS, label, display: `${score}/${MAXPTS}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "🏗️", title: "Portfolio Architect", ...result });
  $("#acts").innerHTML = "";
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => location.reload() }, ["↻ Play again"]));
  $("#progress").textContent = "Game over · 8 deals reviewed";
}

renderBcg();
renderDeal();
