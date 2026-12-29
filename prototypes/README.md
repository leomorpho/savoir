# Does the picture earn its place?

Run `./prototypes/build.sh` at the repository root and open `build/prototypes/index.html`. The preview is independent of Anki. Try a question, check it, then open **Why it is built this way** for the objective, original limitation, visual choice, validation and cost. Reset repeats a setup. Try again can change it.

## A decision for each card

Write down the tempting wrong belief and a situation where it predicts a different result. Finish the sentence “Without this picture the learner would struggle to see ___.” If the blank is just a term, a number or a restatement, keep the text. A planned animation is a candidate, not a requirement.

| Card and phase | What the learner does and what to look for | A later test without the picture |
|---|---|---|
| waiting-lines · Recall | Sketch mean time in the system. The solid curve exposes where a straight-line guess misses the bend. For one server with Poisson arrivals and independent exponential service, the mean relative to idle service time is 1/(1 − load). Check grades a rising shape with late acceleration, not exact values. | Which team will see a worse delay spike under the same extra load, one at 40% or one at 85%? Explain using spare capacity. |
| loss-is-a-choice · Learn | Pull one observation away. Both fits share the data. Identify the fit minimizing squared vertical residuals, then inspect the areas. Retry mirrors the data and switches labels. | Which loss would you choose for occasional bad sensor readings? What if large misses are especially costly? |
| api-evolution · Apply | Order six operations. A write and reads between operations expose the first missing value. One order survives all 720 permutations under this model with one backfill and no later repair. | A service backfills before enabling dual writes. Which records need repair? |
| gradient-paths · Learn | Turn the surface, vary the rate, inspect the trail. The overhead view shows oscillation. The side view explains why a step can end uphill. Success means both coordinate errors end below 12% of their starting values after 14 steps. | With the same gentle slope and steeper walls, what happens to the largest stable rate? |
| file-capabilities · Learn | Advance and rewind the name change, predict which program reads the secret. A stationary handle and moving name make identity visible. The original file itself stays unchanged. | Would keeping a handle also protect against another writer editing that same file? |
| rare-positive-alerts · Recall | Predict before seeing the crowd. A still diagram filters 200 visitors down to 11 alarms, only one real. Movement would add no information. | Keep detector accuracy fixed and screen a higher-risk group. How does the fraction of true alarms change? |

## How feedback changes the next draft

Record first attempt separately from the verdict. **It clicked** is a hypothesis. On a later review ask the transfer question above, without labels or a replay. Compare the explanation with a text-only attempt on a comparable case. Keep the interaction if the learner can explain the cause and use it again at reasonable review cost. No retention improvement has been measured yet.

* **Too easy** — check whether a label, position or default gave it away. Reverse the situation or move the picture to the answer. Retire the exercise if the principle is already obvious.
* **Confusing** — ask which state was hard to read. Remove a control or show the first broken invariant, then retest with a fresh case.
* **Text was enough** — default to text. Keep a still only if it resolves a specific remaining error.
* A wrong prediction followed by a good explanation can be useful. Repeated tapping until green is weak evidence. Change one thing per revision and record the reason and later outcome.

Verdicts, notes and first correctness stay in browser storage when available. **Copy all verdicts** exports plain text manually. A reset does not erase first attempts. Use a fresh browser profile for an independent reviewer. This is an authoring loop. Nothing trains a model, changes an interval or sends analytics.

## Integration boundary

Current cards use lesson Markdown, exercises.json and either text/1 or interactive/1. In interactive decks lab references select figures and task IDs select model.js logic. The shared card runner, seeded rounds, levers and Three.js stage already cover configuration exercises. Keep those. Existing content checks and cards/models.js check tasks and answers independently of display.

The preview uses ordinary JavaScript, DOM, CSS and inline SVG for five activities. Only Valley loads the separate Three.js bundle. It draws on change and during short runs, disconnects its observer and disposes graphics on exit. No new packages, images, D3 or second graphics engine. Reduced motion jumps to endpoints. Swap is manually stepped. Rename stops at the first fault. Reset cancels a run. WebGL is required for the valley preview.

For a pilot, reuse a serializable reference such as `{"kind":"curve","phase":"answer","scenario":"waiting-lines"}`. Keep the question and plain answer in the existing exercise. Resolve kind through a local registry. Keep inputs and domain rules in the concept, transient state and drawing in mount, validation in pure functions and feedback in the answer. Custom experiences can supply mount, check and optional close. The preview uses JS descriptors directly. No schema migration has shipped.

Learn belongs in a lesson. Recall keeps revealing figures on the back, with an optional blank input on the front. Apply can use a seeded task. Preserve Show answer, self-rating, text fallback and the scheduler even if graphics fail. Before adopting any prototype, check real Anki webviews, physical touch targets, review time and transfer. Compare Valley with a contour plot before accepting the extra bundle. Decide whether sketching belongs in ordinary reviews or only in lessons.

## Interaction references

These are design observations from public examples and lesson descriptions. The proposed transfer tests are our own.

| Example | Learner action, insight and reusable design |
|---|---|
| [Brilliant · Order Logic](https://brilliant.org/courses/logic-deduction/) | Combine neighbor and comparison clues to deduce an arrangement. A partial order exposes which positions remain possible. Ask for a construction. |
| [Explorable Explanations](https://explorabl.es/) · [Parable of the Polygons](https://ncase.me/polygons/) | Move only dissatisfied shapes. Local constraints accumulate into visible segregation. Let the learner enact one rule before running many steps. |
| [Mathigon · Pythagoras](https://mathigon.org/course/triangles/pythagoras) | Switch between arrangements of four triangles. The unchanged outer area makes equality of the remaining squares visible. Preserve objects across views. |
| [PhET · Energy Skate Park](https://phet.colorado.edu/sims/html/energy-skate-park-basics/latest/energy-skate-park-basics_en.html) | Release a skater at different heights and watch energy bars trade height for speed. Link one manipulation to a second representation. |
| [Seeing Theory · Basic Probability](https://seeing-theory.brown.edu/basic-probability/index.html) | Toss coins repeatedly and compare observed frequencies to probability. Keep the reference visible as the sample grows. |
| [Red Blob Games · A*](https://www.redblobgames.com/pathfinding/a-star/introduction.html) | Move endpoints and step the frontier. Visited cells show the cost of finding a path that the final route hides. |
| [Bartosz Ciechanowski · Gears](https://ciechanow.ski/gears/) | Change speed and pause rotation. Following a point on a rim distinguishes angular speed from distance traveled. |
| [Nicky Case · The Evolution of Trust](https://ncase.me/trust/) | Play repeated rounds against different strategies. A response to a previous choice makes the effect of future encounters tangible. |
| [Explained Visually · Markov Chains](https://setosa.io/ev/markov-chains/) | Change transition probabilities and follow the state changes. Edge weights connect a local chance to a sequence. |
| [VisuAlgo · Sorting](https://visualgo.net/en/sorting) | Step through comparisons and swaps alongside pseudocode. The active line connects each mutation to its cause. |
| [Learn Git Branching](https://learngitbranching.js.org/) | Enter commands to reach a target graph. Branch labels move independently of commits, exposing the difference between references and history. |
| [H5P · Chessboard Setup](https://h5p.org/drag-and-drop) | Place pieces in their starting squares. Checking each location isolates errors in spatial recall. Provide tap and keyboard alternatives. |
| [3Blue1Brown · Linear transformations](https://www.3blue1brown.com/lessons/linear-transformations) | Follow basis vectors and a full grid through a transformation. Predict a vector endpoint, then watch what remains parallel. |
| [Distill · Momentum](https://distill.pub/2017/momentum/) | Compare optimization trajectories across step sizes and momentum. A trail preserves oscillation and convergence that a final point conceals. |
