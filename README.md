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

> 💡 Why a server? The hub fetches `games.json`, which browsers block over `file://`. Individual
> games (the sliders/quiz) also open fine by double-clicking their `index.html`.

Or just open **`index.html`** in a browser for the hub (some browsers need the server above).

---

## 🕹️ The games

| Session | Topic | Game | Style |
|:--:|---|---|---|
| **2** | Competitive analysis: the traditional view | 🎯 [Five Forces Analyzer](sessions/session-02-competitive-analysis/five-forces/) | Framework |
| **3** | Competitive dynamics | ⚔️ [Price War](sessions/session-03-competitive-dynamics/price-war/) | Simulation |
| **4** | Resources and capabilities | 🧠 [VRIO Scenarios](sessions/session-04-resources-capabilities/vrio-quiz/) | Quiz |
| **5** | Cost-based advantage & differentiation | 🚧 Planned | — |
| **6** | Vertical integration & diversification | 🚧 Planned | — |
| **7** | Mergers, acquisitions & alliances | 🚧 Planned | — |
| **8** | Strategies for internationalisation | 🚧 Planned | — |
| **9** | Digital strategy | 🚧 Planned | — |
| **10** | Strategy in uncertain environments | 🚧 Planned | — |

Each planned session already has a folder, a `README.md`, and a `SPEC.md` describing a candidate game
— so the roadmap is visible and ready to build out. 🛠️

---

## 🧩 Three flavours of game

- 🎯 **Interactive frameworks** — play with a model (sliders/diagrams) and watch the conclusion change.
- ⚔️ **Decision simulations** — make choices over rounds and see outcomes unfold against an opponent.
- 🧠 **Quizzes / scenarios** — test concepts with scored answers and explanatory feedback.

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

## 🌐 Share it with classmates (GitHub Pages)

Host the playground for free so anyone can play via a link:

1. Push this repo to GitHub.
2. Repo **Settings → Pages**.
3. **Build and deployment → Source: _Deploy from a branch_**, branch **`main`**, folder **`/ (root)`**.
4. Save — your hub goes live at `https://<your-username>.github.io/strategy/`. 🎉

---

## 🛠️ Tech notes

- Vanilla **HTML + CSS + ES modules**. No dependencies, no toolchain.
- The only "engine" code lives in `assets/js/`: `ui.js` (DOM/sliders), `sim.js` (maths + a tiny
  canvas `LineChart`), `quiz.js` (scenario engine).
- Works in any modern browser; mobile-friendly layout.

---

## 📜 License

Released under the **GNU GPL-3.0** — see [LICENSE](LICENSE).

---

*Made with ☕ and game theory, for Imperial College GMBA · Strategy.*
