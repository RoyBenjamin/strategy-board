/* VRIO Scenarios — Session 4, resources & capabilities.
   Pure content on top of the shared quiz engine. */

import { runQuiz } from "../../../assets/js/quiz.js";
import { mountHowTo } from "../../../assets/js/howto.js";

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

const questions = [
  {
    prompt: "A regional bakery uses the same commercial ovens, flour suppliers and recipes available to every competitor in town. Its bread is good but unremarkable. In VRIO terms, where does this resource land?",
    options: [
      "Sustained competitive advantage",
      "Temporary competitive advantage",
      "Competitive parity — valuable but not rare",
      "Competitive disadvantage",
    ],
    answer: 2,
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
    answer: 1,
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
    answer: 2,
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
    answer: 2,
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
    answer: 1,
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
    answer: 2,
    explain: "Value is the first gate. If a resource doesn't help exploit an opportunity or neutralise a threat, rarity and inimitability are irrelevant — it can even be a costly disadvantage.",
  },
];

runQuiz(document.querySelector("#quiz"), questions);
