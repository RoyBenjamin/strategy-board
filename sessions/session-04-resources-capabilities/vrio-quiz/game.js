/* VRIO Scenarios — Session 4, resources & capabilities.
   Pure content on top of the shared quiz engine. */

import { runQuiz } from "../../../assets/js/quiz.js";
import { mountHowTo } from "../../../assets/js/howto.js";
import { mountByline } from "../../../assets/js/byline.js";

mountHowTo({
  type: "quiz",
  goal: "Classify each resource's competitive implication by walking the VRIO chain.",
  steps: [
    "Read the scenario — each one isolates a single link in the chain.",
    "Walk the gates <strong>in order</strong>: Valuable → Rare → costly to Imitate → Organised.",
    "The <strong>first gate the resource fails</strong> decides the verdict — pick that answer.",
    "Read the explanation before moving on; the misses are where the learning is.",
  ],
  playingWell: "You can name <em>which gate</em> a resource fails and why — not just guess the right verdict.",
  idea: "The <strong>Resource-Based View (VRIO)</strong> — advantage comes from inside the firm, and only resources that pass all four gates sustain it; each failed gate maps to a different competitive outcome.",
});

mountByline();

const questions = [
  {
    prompt: "A regional bakery uses the same commercial ovens, flour suppliers and recipes available to every competitor in town. Its bread is good but unremarkable. In VRIO terms, where does this resource land?",
    options: [
      "Sustained competitive advantage",
      "Temporary competitive advantage",
      "Competitive parity — valuable but not rare",
      "Competitive disadvantage",
    ],
    answer: 2, tag: "Rarity",
    explain: "The capability is valuable (customers want bread) but everyone has it, so it is not rare. Valuable-but-common resources yield parity, not advantage.",
  },
  {
    prompt: "A logistics firm has a routing algorithm that genuinely cuts delivery costs 20% below rivals. It was published last year in an open academic paper and rivals are now copying it. Best VRIO verdict?",
    options: [
      "Sustained competitive advantage",
      "Temporary competitive advantage — valuable & rare, but imitable",
      "Competitive parity",
      "Not a resource at all",
    ],
    answer: 1, tag: "Imitability",
    explain: "Valuable and (for now) rare gives an edge — but because it is cheap to imitate, the advantage erodes. That's the textbook 'temporary' case.",
  },
  {
    prompt: "A consultancy's edge comes from 30 years of accumulated client relationships and a culture of trust that new entrants can't simply buy or copy quickly. The firm is well-run and exploits it fully. VRIO verdict?",
    options: [
      "Competitive parity",
      "Temporary competitive advantage",
      "Sustained competitive advantage",
      "Competitive disadvantage",
    ],
    answer: 2, tag: "Imitability",
    explain: "Valuable, rare, costly to imitate (path-dependent, socially complex) AND the firm is organised to use it — all four boxes ticked = sustained advantage.",
  },
  {
    prompt: "A pharma company holds a patent on a blockbuster drug (valuable, rare, hard to imitate) but its sales force is in chaos and it can't get the drug to doctors. What is the limiting factor?",
    options: [
      "The resource isn't valuable",
      "The resource isn't rare",
      "The firm isn't Organised to capture the value",
      "The resource is easily imitated",
    ],
    answer: 2, tag: "Organisation",
    explain: "The 'O' in VRIO: even a V-R-I resource creates no realised advantage if the firm lacks the structure, processes and systems to exploit it.",
  },
  {
    prompt: "Why is a 'socially complex' capability (e.g. teamwork, reputation, culture) often a better source of sustained advantage than a single star hire or a piece of equipment?",
    options: [
      "It is cheaper to build",
      "It is causally ambiguous and path-dependent, so rivals struggle to imitate it",
      "It is always more valuable to customers",
      "It never needs to be organised",
    ],
    answer: 1, tag: "Imitability",
    explain: "Imitation barriers are the crux of 'sustained'. Socially complex, causally ambiguous, path-dependent resources are hard for rivals to copy or buy — unlike a transferable asset.",
  },
  {
    prompt: "A resource is rare and very hard to imitate, but customers don't actually care about what it produces and won't pay for it. VRIO verdict?",
    options: [
      "Sustained competitive advantage",
      "Temporary competitive advantage",
      "Competitive disadvantage — it fails the Value test",
      "Competitive parity",
    ],
    answer: 2, tag: "Value",
    explain: "Value is the first gate. If a resource doesn't help exploit an opportunity or neutralise a threat, rarity and inimitability are irrelevant — it can even be a costly disadvantage.",
  },
  {
    prompt: "For decades, a photography firm's mastery of film chemistry was valuable, rare, inimitable and fully exploited. Then smartphones arrived and film demand collapsed. What does VRIO say about the capability now?",
    options: [
      "Still a sustained advantage — the capability itself hasn't changed",
      "It now fails the Value test — value is context-dependent, and the context moved",
      "It now fails the Rarity test — everyone has film chemistry",
      "It now fails the Organisation test",
    ],
    answer: 1, tag: "Value",
    explain: "Nothing about the capability changed — the environment did. Value is granted by the market, not owned by the firm, so a shift in demand or technology can silently switch a 'V' to a 'not-V'. This is why resources need maintenance and reconfiguration (the Klöckner problem: yesterday's advantage, digitising industry).",
  },
  {
    prompt: "Two retail chains buy the same off-the-shelf CRM software. One simply installs it; the other weaves it into a distinctive store-service culture, producing personalised service rivals can't seem to match. Where does the second chain's rarity come from?",
    options: [
      "The software — enterprise CRM systems are rare",
      "Nowhere — since the software is common, there can be no rarity",
      "The combination: a common resource bundled with a distinctive complementary capability is itself rare",
      "Rarity doesn't matter once a resource is valuable",
    ],
    answer: 2, tag: "Rarity",
    explain: "Resources are rarely rare in isolation — combinations are. A commodity input bundled with a socially complex capability (the service culture) forms a bundle few competitors hold. That's also why the imitators who buy the same software keep failing to replicate the result.",
  },
  {
    prompt: "A hedge fund's stellar returns trace almost entirely to one star portfolio manager — publicly profiled, headhunted weekly, and personally loyal to no one. VRIO verdict on this 'resource'?",
    options: [
      "Sustained competitive advantage — talent is inimitable",
      "Temporary at best — the resource is mobile, so rivals can simply hire it away",
      "Competitive parity",
      "Competitive disadvantage",
    ],
    answer: 1, tag: "Imitability",
    explain: "Imitation includes ACQUIRING the resource, not just copying it. A resource that can walk out the door (and capture its own value in pay negotiations) fails the costly-to-imitate test — unlike capabilities embedded in teams, culture and process, which don't fit in an elevator.",
  },
  {
    prompt: "A conglomerate acquires a nimble direct-to-consumer brand whose speed was valuable, rare and hard to imitate — then routes every launch through quarterly corporate sign-off. Launch speed halves within a year. What happened, in VRIO terms?",
    options: [
      "The brand's resources were never really rare",
      "The Organisation test cuts both ways — the wrong structure can destroy a resource's value, not just fail to exploit it",
      "Imitability failed: rivals copied the brand",
      "Nothing — VRIO only applies to standalone firms",
    ],
    answer: 1, tag: "Organisation",
    explain: "'O' is not a formality at the end of the checklist — it's the machinery that converts potential into realised advantage, and mismatched machinery runs in reverse. The same test explains many failed acquisitions: the buyer pays for V-R-I and then organises it away.",
  },
];

runQuiz(document.querySelector("#quiz"), questions, { share: { emoji: "🧠", title: "VRIO Scenarios" } });
