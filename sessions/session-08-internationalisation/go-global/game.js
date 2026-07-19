/* 🌍 Go Global — Session 8, strategies for internationalisation.

   Six market-entry scenarios. Each asks the three calls behind every
   internationalisation decision:
     1. Strategy posture — the integration–responsiveness grid
        (international / multidomestic / global / transnational)
     2. Entry mode — the commitment ladder
        (export / licensing–franchising / joint venture / wholly owned)
     3. Timing — enter now / wait / don't enter
   Answers are scored against an expert read explained from the evidence.     */

import { $, el, feedbackBlock, stamp } from "../../../assets/js/ui.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { mountByline } from "../../../assets/js/byline.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

mountHowTo({
  type: "framework",
  goal: "Make the three calls — posture, entry mode, timing — from the evidence, six markets in a row.",
  steps: [
    "Read the company and the market <strong>evidence</strong>; every answer is driven by a bullet in there.",
    "Pick the <strong>posture</strong>: how much global integration vs local responsiveness does this market demand?",
    "Pick the <strong>entry mode</strong>: the lowest rung of the commitment ladder that still captures the value.",
    "Pick the <strong>timing</strong>, lock it in, and read the expert's reasoning before the next market.",
  ],
  playingWell: "You can point at the specific evidence bullet that forced each answer — regulation forced the partner, service needs forced the presence, uncertainty made waiting valuable.",
  idea: "The <strong>integration–responsiveness framework + entry modes</strong> — there is no best way to go global; posture, vehicle and timing must each match the market's pressures, and mismatches (not markets) are what kill expansions.",
});
initChallenge();
mountByline();

/* ---------- decision options ---------- */

const POSTURES = [
  { key: "international", label: "International — export the home formula" },
  { key: "multidomestic", label: "Multidomestic — adapt deeply, country by country" },
  { key: "global", label: "Global — standardise and centralise" },
  { key: "transnational", label: "Transnational — global core, local flex" },
];
const MODES = [
  { key: "export", label: "Export / distributors" },
  { key: "license", label: "Licensing / franchising" },
  { key: "jv", label: "Joint venture" },
  { key: "wholly", label: "Wholly-owned operation" },
];
const TIMINGS = [
  { key: "now", label: "Enter now" },
  { key: "wait", label: "Wait for clarity" },
  { key: "skip", label: "Don't enter" },
];

/* ---------- scenarios ---------- */

const CASES = [
  {
    tag: "Fast fashion · low distance", title: "👗 Vera Moda → Germany",
    brief: "Vera Moda, a Spanish fast-fashion retailer built on 2-week design-to-rack speed, eyes Germany — Europe's biggest apparel market.",
    evidence: [
      "EU single market: no tariffs, no regulatory surprises, trivial logistics distance from Spain.",
      "German customers buy the same global trends the model is built on; the offer needs no real adaptation.",
      "The speed advantage depends on tight central control of stores, stock and markdowns.",
      "Two rival fast-fashion chains are scrambling for the same prime high-street locations this year.",
    ],
    posture: "global", mode: "wholly", timing: "now",
    explain: "Everything here pushes one way: integration pressure is high (speed comes from central control), responsiveness pressure is low (same trends, same season, no rules in the way) → a GLOBAL posture. The advantage lives in operations, so it can't be handed to a partner — WHOLLY-OWNED stores keep the speed loop intact, and the single market makes commitment cheap. Timing: NOW, because the scarce asset is prime locations and rivals are moving. This is Zara's home-turf playbook.",
  },
  {
    tag: "Fast fashion · high distance + regulation", title: "👗 Vera Moda → India",
    brief: "Same company, very different market: a fast-growing middle class, but a long way from A Coruña in every sense.",
    evidence: [
      "Foreign single-brand retailers face local-sourcing rules and have historically operated via local partners.",
      "Fits, fabrics and occasion-wear demand real adaptation; festival calendars drive the retail year.",
      "Modern retail runs through a handful of mall operators and conglomerate-owned retail groups.",
      "An established local retail group is offering a partnership, bringing sites, compliance and market knowledge.",
    ],
    posture: "transnational", mode: "jv", timing: "now",
    explain: "The brand and supply engine stay global, but sizing, product mix and the retail calendar must localise → TRANSNATIONAL: global core, local flex. Regulation and channel access make a partner nearly unavoidable — a JOINT VENTURE with the local group converts barriers into an asset (this is literally how Zara entered India, with Tata's Trent). Timing: NOW — the middle class is compounding and the best partner is on the table today; wait and the partner signs with a rival.",
  },
  {
    tag: "Premium dairy · trust exports", title: "🥛 NoordZuivel → China",
    brief: "A Dutch dairy co-op's infant formula sells at home for a fraction of what anxious parents in China pay for imported tins.",
    evidence: [
      "After domestic safety scandals, 'imported and sealed abroad' is exactly what customers are paying for.",
      "A cross-border e-commerce channel lets foreign brands sell direct without local manufacturing.",
      "The product is globally standard — the formula, packaging and branding change little between markets.",
      "Local production would erase the made-in-Holland origin that carries the price premium.",
    ],
    posture: "international", mode: "export", timing: "now",
    explain: "The value IS the home origin — so this is the textbook INTERNATIONAL (home-replication) posture: make it at home, ship it out. Any deeper localisation would destroy the premium (evidence bullet four is the giveaway). EXPORT via the cross-border channel is the lowest-commitment rung on the ladder and it captures all the value on offer. NOW: the trust premium is today's window, and low-commitment entries are cheap to reverse if it closes.",
  },
  {
    tag: "Food service · partner country", title: "🍔 Patty Republic → Gulf states",
    brief: "A US fast-casual burger chain gets approached by three Gulf conglomerates wanting to bring the brand to the region's booming mall culture.",
    evidence: [
      "Menus need halal certification, no-alcohol formats and local flavour lines — deep, country-level adaptation.",
      "Nearly every successful Western food brand in the region operates through a master-franchise conglomerate.",
      "Those conglomerates own the mall relationships, licences and hiring pipelines outright.",
      "Restaurant operations don't travel: labour law, sponsorship rules and customs differ by country.",
    ],
    posture: "multidomestic", mode: "license", timing: "now",
    explain: "Responsiveness pressure dominates — menu, format and operations bend country by country while the brand travels → MULTIDOMESTIC. The scarce assets (malls, licences, local operating skill) belong to the master-franchise groups, and FRANCHISING is the region's proven vehicle: they carry the capital and local risk, you collect royalties and protect the brand standard. NOW — three suitors are at the table, and franchise economics mean speed costs you almost nothing.",
  },
  {
    tag: "B2B equipment · policy fog", title: "⚙️ Brandt Pumpen → Brazil",
    brief: "A German industrial-pump maker sees Brazil's water-infrastructure programme dangling contracts worth a decade of growth.",
    evidence: [
      "High tariffs plus local-content rules in public procurement make straight exports uncompetitive.",
      "Buyers choose on service-response time; contracts are won and kept through a local service network.",
      "A capable mid-size local manufacturer is offering partnership talks with a six-month exclusivity window.",
      "A general election in three months will decide whether the procurement-reform bill (and the programme's budget) survives.",
    ],
    posture: "transnational", mode: "jv", timing: "wait",
    explain: "Engineering, IP and quality standards stay globally integrated; manufacturing and service must localise (tariffs, local content, response time) → TRANSNATIONAL. The JOINT VENTURE is the mode the barriers dictate: it jumps the tariff wall and buys the service network you can't build in time. But the timing answer is WAIT — the entire prize depends on a bill that lives or dies in three months, you hold a six-month exclusivity window, and committing capital before the election buys risk without buying advantage. Waiting here isn't indecision; it's a free option.",
  },
  {
    tag: "Digital platform · blocked front door", title: "📺 Streamora → China",
    brief: "A global streaming platform with local originals in 30 countries looks at the world's largest video audience.",
    evidence: [
      "Foreign streaming platforms cannot operate directly; video services require local licences foreign firms don't get.",
      "Domestic giants with deep content war chests already dominate the market.",
      "Your platform, tech stack and originals engine run as one global system everywhere else.",
      "Local platforms actively license foreign shows — and pay well for exclusive catalogues.",
    ],
    posture: "transnational", mode: "license", timing: "now",
    explain: "The company's posture stays TRANSNATIONAL — one global platform, deeply local content — but in this market the front door is closed by regulation, full stop. The only value on offer is what the market will let in: LICENSING your catalogue to the domestic platforms (exactly what Netflix did with iQiyi). It monetises the asset with zero operating exposure. NOW — content is perishable and licence revenue starts immediately. The lesson: when entry is blocked, the question becomes which slice of value can still cross the border.",
  },
];

/* ---------- state & rendering ---------- */

let idx = 0, score = 0;
const MAXPTS = CASES.length * 5;  // posture 2 + mode 2 + timing 1
const dims = { posture: 0, mode: 0, timing: 0 };  // correct counts per dimension
let picks = { posture: null, mode: null, timing: null };

function chipGroup(mount, options, dim) {
  const btns = options.map((o, i) =>
    el("button", { class: "q-option", style: "display:inline-block;width:auto;margin:4px 6px 4px 0;padding:8px 12px;font-size:14px",
      onclick: () => {
        picks[dim] = o.key;
        btns.forEach((b, bi) => { b.classList.toggle("sel", bi === i); b.style.borderColor = bi === i ? "var(--ink)" : ""; });
        maybeEnableLock();
      } }, [o.label]));
  btns.forEach((b) => mount.appendChild(b));
  return btns;
}

function maybeEnableLock() {
  const ready = picks.posture && picks.mode && picks.timing;
  const btn = $("#lockBtn");
  if (btn) btn.disabled = !ready;
}

function renderCase() {
  const c = CASES[idx];
  picks = { posture: null, mode: null, timing: null };
  $("#feedback").innerHTML = "";
  $("#acts").innerHTML = "";
  $("#progress").textContent = `Market ${idx + 1} of ${CASES.length}`;

  const box = $("#case");
  box.innerHTML = "";
  box.appendChild(el("span", { class: "case__tag" }, [c.tag]));
  box.appendChild(el("h3", {}, [c.title]));
  box.appendChild(el("p", { class: "muted", style: "margin:0 0 4px" }, [c.brief]));
  box.appendChild(el("ul", { class: "evidence" }, c.evidence.map((e) => el("li", {}, [e]))));

  const d1 = el("div", { class: "decision" }, [
    el("h4", {}, ["1️⃣ Strategy posture"]),
    el("p", { class: "hintline" }, ["how strong is the pressure for global integration vs local responsiveness?"]),
  ]);
  chipGroup(d1, POSTURES, "posture");
  box.appendChild(d1);

  const d2 = el("div", { class: "decision" }, [
    el("h4", {}, ["2️⃣ Entry mode"]),
    el("p", { class: "hintline" }, ["the commitment ladder: export → license/franchise → JV → wholly-owned"]),
  ]);
  chipGroup(d2, MODES, "mode");
  box.appendChild(d2);

  const d3 = el("div", { class: "decision" }, [
    el("h4", {}, ["3️⃣ Timing"]),
    el("p", { class: "hintline" }, ["windows close — but under uncertainty, waiting is an option with value"]),
  ]);
  chipGroup(d3, TIMINGS, "timing");
  box.appendChild(d3);

  box.appendChild(el("div", { class: "center", style: "margin-top:14px" }, [
    el("button", { class: "btn primary", id: "lockBtn", disabled: "true", onclick: lockIn }, ["Lock in the three calls ▶"]),
  ]));
}

function lockIn() {
  const c = CASES[idx];
  let pts = 0;
  const marks = [];
  if (picks.posture === c.posture) { pts += 2; dims.posture++; marks.push("✅ posture"); }
  else marks.push(`❌ posture (expert: ${POSTURES.find((p) => p.key === c.posture).label})`);
  if (picks.mode === c.mode) { pts += 2; dims.mode++; marks.push("✅ entry mode"); }
  else marks.push(`❌ entry mode (expert: ${MODES.find((m) => m.key === c.mode).label})`);
  if (picks.timing === c.timing) { pts += 1; dims.timing++; marks.push("✅ timing"); }
  else marks.push(`❌ timing (expert: ${TIMINGS.find((t) => t.key === c.timing).label})`);
  score += pts;
  $("#scoreline").textContent = `Score ${score} / ${(idx + 1) * 5}`;

  $("#case").querySelectorAll("button").forEach((b) => (b.disabled = true));
  const cls = pts >= 4 ? "good" : pts >= 2 ? "flat" : "bad";
  $("#feedback").appendChild(feedbackBlock({
    tone: cls,
    verdict: `<strong>${pts}/5 points</strong> — ${marks.join(" · ")}.`,
    why: `<strong>The expert read:</strong> ${c.explain}`,
  }));

  const last = idx >= CASES.length - 1;
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => (last ? finish() : next()) },
    [last ? "See the debrief ▶" : "Next market ▶"]));
}

function next() { idx++; renderCase(); }

function finish() {
  const pct = Math.round((score / MAXPTS) * 100);
  const weakest = Object.entries(dims).sort((a, b) => a[1] - b[1])[0];
  const names = { posture: "the integration–responsiveness posture", mode: "the entry-mode ladder", timing: "timing" };
  const verdict =
    pct >= 80 ? `🏆 <strong>Globally fluent.</strong> You read the pressures market by market — integration where operations rule, responsiveness where regulation and taste rule, and commitment sized to the barrier.` :
    pct >= 50 ? `📈 <strong>Getting there.</strong> Your weakest dimension was <strong>${names[weakest[0]]}</strong> (${weakest[1]}/${CASES.length} right) — replay and, for each market, name the single evidence bullet that forces that call.` :
    `📚 <strong>The map needs another look.</strong> Revisit the integration–responsiveness grid and the commitment ladder, then replay — every scenario's answer is sitting in one or two evidence bullets.`;

  $("#case").innerHTML = "";
  $("#case").appendChild(el("h3", {}, ["🌍 Expansion debrief"]));
  $("#case").appendChild(el("p", { class: "muted", html:
    `Final score <strong>${score}/${MAXPTS}</strong> (${pct}%) · posture ${dims.posture}/${CASES.length} · mode ${dims.mode}/${CASES.length} · timing ${dims.timing}/${CASES.length}.` }));
  $("#feedback").innerHTML = "";
  $("#feedback").appendChild(el("div", { class: "feedback " + (pct >= 80 ? "good" : pct >= 50 ? "flat" : "bad"), html: verdict }));
  const label = pct >= 80 ? "Globally fluent" : pct >= 50 ? "Getting there" : "Map needs another look";
  stamp($("#feedback").lastChild);
  const result = { score, max: MAXPTS, label, display: `${score}/${MAXPTS}` };
  recordResult(gameIdFromPath(location.pathname), result);
  mountShare($("#feedback"), { emoji: "🌍", title: "Go Global", ...result });
  $("#acts").innerHTML = "";
  $("#acts").appendChild(el("button", { class: "btn primary", onclick: () => location.reload() }, ["↻ Play again"]));
  $("#progress").textContent = "Game over · 6 markets weighed";
}

renderCase();
