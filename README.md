# 🎓 Strategy Games Playground

> A collection of small, playable browser games that teach **strategy** — built as a learning
> playground for the **Strategy** module of my GMBA at **Imperial College Business School**. 🃏📈

Learn a framework by *doing*: nudge the five forces and watch an industry's profit potential move,
fight a price war against a reactive rival, or reason through a VRIO scenario. One shelf of games per
course session.

---

## 🚀 Quick start

Everything is **plain HTML/CSS/JavaScript — no install, no build step.**

```bash
# from the repo root
python3 -m http.server 8000
# then open http://localhost:8000
```

> 💡 Why a server? The games load as **ES modules** and the hub `fetch`es `games.json` — both of which
> browsers block over `file://`. Run the little server above (or use the hosted site); don't open the
> files directly.

---

## 🕹️ The games

| Session | Topic | Game | Style |
|:--:|---|---|---|
| **2** | Competitive analysis: the traditional view | 🎯 [Five Forces Analyzer](sessions/session-02-competitive-analysis/five-forces/) | Framework |
| **3** | Competitive dynamics | ⚔️ [Price War](sessions/session-03-competitive-dynamics/price-war/) | Simulation |
| **4** | Resources and capabilities | 🧠 [VRIO Scenarios](sessions/session-04-resources-capabilities/vrio-quiz/) | Quiz |
| **5** | Cost-based advantage & differentiation | ⚖️ [Stuck in the Middle?](sessions/session-05-cost-and-differentiation/stuck-in-the-middle/) | Simulation |
| **6** | Vertical integration & diversification | 🏗️ [Portfolio Architect](sessions/session-06-integration-diversification/portfolio-architect/) | Framework |
| **7** | Mergers, acquisitions & alliances | 💸 [Winner's Curse](sessions/session-07-ma-and-alliances/winners-curse/) | Simulation |
| **8** | Strategies for internationalisation | 🌍 [Go Global](sessions/session-08-internationalisation/go-global/) | Framework |
| **9** | Digital strategy | 📱 [Platform Wars](sessions/session-09-digital-strategy/platform-wars/) | Simulation |
| **10** | Strategy in uncertain environments | 🧭 [Strategy Compass](sessions/session-10-uncertain-environments/strategy-compass/) | Framework |

All nine sessions ship a playable game wrapped in a **learning sandwich**: a **mission strip** up top
(the goal, always visible — steps, what good play looks like, and the strategy idea to watch for are
one tap away in a collapsed "How to play"), and a **debrief** below the game (🎓 what this teaches +
🧭 take-it-to-class reflection questions) that ties the play back to the framework and the session's
cases.
Every game is **turn-based and thinking-first** — you read evidence, make a strategic call, and get
scored, explained feedback grounded in the session's cases (Sky Airline vs JetSMART, Ferrero's
hazelnuts, Zara, Just Eat / Takeaway.com…). No reflexes required. 🧠

---

## 🧩 Three flavours of game

- 🎯 **Interactive frameworks** — play with a model (sliders/diagrams) and watch the conclusion change.
- ⚔️ **Decision simulations** — make choices over rounds and see outcomes unfold against an opponent.
- 🧠 **Quizzes / scenarios** — test concepts with scored answers and explanatory feedback.

---

## 🏁 Challenge a classmate

Finish any game and hit **📋 Copy challenge** — it copies a line with your score and a link. Open that
link and you'll see a banner naming the read to beat; finish the game yourself and it tells you if you
did. No accounts, no server: the whole challenge — game, label, score — is packed into the URL's hash.
Paste it in the group chat. 🎲

The hub also remembers what you've played, quietly, in your own browser: cards you've completed pick
up a **`✓ played ×N · best …`** stamp, and the header tallies how many of the nine are playable and
how many you've tried. It's all local — nothing leaves your machine.

---

## 🗂️ How it's organised

```
strategy/
├── index.html          # 🏠 hub — lists every game, generated from games.json
├── games.json          # 📇 the manifest that drives the hub
├── assets/             # 🎨 shared theme + reusable game "engines" (ui / sim / quiz)
├── templates/          # 📋 copy these to start a new game (+ spec template)
├── sessions/           # 📚 one folder per course session, games inside
└── docs/               # 📖 DESIGN.md (conventions) + ADDING-A-GAME.md (how-to)
```

Every game ships a **`SPEC.md`** — a one-page brief: learning goal, the framework it teaches,
mechanics, and what "playing well" reveals.

---

## ➕ Add your own game

Copy a template, edit it, add one line to `games.json`, done. Full walkthrough in
**[docs/ADDING-A-GAME.md](docs/ADDING-A-GAME.md)**; conventions in **[docs/DESIGN.md](docs/DESIGN.md)**.

```bash
cp -r templates/game-template sessions/session-05-cost-and-differentiation/positioning-tradeoff
# edit SPEC.md → game.js → register it in games.json
```

---

## 🌐 Hosting

**Live at [play-strategy.roybenjamin.com](https://play-strategy.roybenjamin.com).**

It's a zero-build static site, so any static host works. This playground deploys on **Vercel** — point
a project at the repo with **no build command** and the **output/root directory set to the repo root**,
and every push to `main` ships automatically. (GitHub Pages or Netlify work the same way — just serve
the repo root.) 🎉

---

## 🎨 Design — "The Strategy Board"

The visual identity treats strategy's own native artifact — the **grid** (2×2 matrices, payoff
tables) — as the system. A cool drafting-paper field with a faint graph grid, a responsive board of
type-coded play cards each tagged with its session **coordinate** (S02…S10), and a hero **2×2 payoff
matrix** that argues why playing beats reading.

- **Palette:** drafting paper + blue-black ink + three print spot colours that encode game type —
  🟢 viridian = framework, 🔴 vermilion = simulation, 🔵 cobalt = quiz.
- **Type:** `Archivo` (display) · `Newsreader` (prose) · `IBM Plex Mono` (coordinates / data).
- Full system + tokens documented in **[docs/DESIGN.md](docs/DESIGN.md)** (§ Visual identity).

## 🛠️ Tech notes

- Vanilla **HTML + CSS + ES modules**. No build step, no framework.
- One CDN call: web fonts via Google Fonts (`@import` in `theme.css`); everything falls back to
  system fonts offline.
- "Engine" code lives in `assets/js/`: `ui.js` (DOM/sliders/feedback), `sim.js` (maths + a theme-aware
  canvas `LineChart`), `quiz.js` (scenario engine), `results-core.js` / `share.js` / `progress.js`
  (challenge links + local progress). Game colours derive from CSS variables, so retheming is a
  one-file change.
- Responsive to mobile, visible keyboard focus, `prefers-reduced-motion` respected.
- The pure logic (`results-core.js`, `progress.js`) is unit-tested with Node's built-in runner — no
  npm, no package.json. From the repo root (Node ≥22.7): `node --test`.

---

## 👤 About the author

Built by **Roy Benjamin** — GMBA student at Imperial College Business School, learning strategy by
building it. Say hi on [LinkedIn](https://www.linkedin.com/in/roy-b/) — and yes, this repo is the
portfolio piece: developed in the open, zero-build, reviewed and tested.

---

## 📜 License

Released under the **GNU GPL-3.0** — see [LICENSE](LICENSE).

---

*Made with ☕ and game theory, for Imperial College GMBA · Strategy.*
