# ➕ Adding a game

A new game is **copy a folder → edit it → add one line to `games.json`**. ~5 minutes.

## 1. Copy the template
Copy `templates/game-template/` into the right session folder and rename it:
```bash
cp -r templates/game-template \
      sessions/session-05-cost-and-differentiation/positioning-tradeoff
```
> If you're starting a brand-new session, make a `sessions/session-NN-topic/` folder first and add a
> `README.md` (copy the style of an existing one).

## 2. Write the spec first
Open the copied `SPEC.md` (it follows `templates/SPEC-template.md`). Fill in the learning goal,
framework, mechanics and scoring **before** coding — it keeps the game focused on one concept.

## 3. Build the game
Edit `index.html` (title, intro, crumbs) and `game.js`. Import only the helpers you need:
```js
import { $, el, slider, bar, scoreColor, feedbackBlock } from "../../../assets/js/ui.js";
import { clamp, LineChart } from "../../../assets/js/sim.js"; // simulations
import { runQuiz } from "../../../assets/js/quiz.js";          // quizzes
```
- **Quiz?** Just write a `questions` array and call `runQuiz(...)` with `{ share: { emoji, title } }` (the engine handles sharing automatically) — see
  `sessions/session-04-resources-capabilities/vrio-quiz/game.js`.
- **Simulation?** Use `LineChart` to plot outcomes over rounds — see the Price War game.
- **Framework?** Wire `slider()` inputs to a live score/`bar()` — see the Five Forces game.
- **Move/answer feedback?** Use `feedbackBlock({tone, verdict, why})` instead of hand-rolled markup —
  one bold verdict line with the reasoning collapsed behind a "Why?" details.

Keep the asset paths as `../../../` (games are three folders deep).

### The learning wrapper (required)
Every game sandwiches the play between two things (the template has both stubbed):
1. **A mission strip** at the top — call `mountHowTo({...})` from `game.js` with the goal, 3–4 short
   steps, what good play looks like, and the strategy idea to watch for. The goal renders always
   visible; the rest collapses into a "How to play" `<details>` so it primes without becoming a wall
   of text on replay.
2. **A debrief panel** at the bottom of `index.html` — `🎓 What this teaches` (tie the mechanic back
   to the framework and the session's cases) plus a `🧭 Take it to class` list of 2–3 reflection
   questions that transfer the idea to real companies.

### Wire up sharing & progress (required)
Right after `mountHowTo(...)`, call `initChallenge()` — it shows a dismissible banner when the page
was opened via a classmate's challenge link, and no-ops otherwise:
```js
import { mountShare, initChallenge } from "../../../assets/js/share.js";
import { recordResult } from "../../../assets/js/progress.js";
import { gameIdFromPath } from "../../../assets/js/results-core.js";

initChallenge();
```
Then at your end screen, record the run and offer a challenge link:
```js
const result = { score, max: MAX, label: "Verdict label", display: `${score}/${MAX}` };
recordResult(gameIdFromPath(location.pathname), result);
mountShare($("#feedback"), { emoji: "🎲", title: "Your Game", ...result });
```
`recordResult` stores the personal best in `localStorage` (the hub reads it back for the `✓ played`
stamp) and no-ops silently if storage is unavailable; `mountShare` renders the "Copy challenge" card
and needs an existing container element on the page (e.g. your game's `#feedback` div or equivalent
end-screen element). **For quizzes, pass `{ share: { emoji, title } }` to `runQuiz()` instead** — the engine wires these automatically. See `templates/game-template/game.js` for the wiring, or
any shipped game (e.g. `sessions/session-02-competitive-analysis/five-forces/game.js`) for it in use.

## 4. Register it on the hub
Add an entry to the matching session's `games` array in `games.json`:
```jsonc
{
  "title": "Positioning Trade-off",
  "emoji": "💰",
  "type": "framework",
  "description": "Slide between cost leadership and differentiation and watch profit react.",
  "path": "sessions/session-05-cost-and-differentiation/positioning-tradeoff/index.html",
  "status": "ready"
}
```

The author byline is standard page chrome — the template already calls `mountByline()` from `assets/js/byline.js`, keep it. Uncomment and fill in the OpenGraph block in your `index.html` (title/description/URL for your game) so shared links unfurl properly.

## 5. Check it
```bash
python3 -m http.server 8000   # from the repo root
# open http://localhost:8000 → your card should appear with a Play ▶ button
```

That's it. Link the game from the session's `README.md` too, if you like.
