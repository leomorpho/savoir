# Where we are

Keep this current: update it in the same change as the work. Finished things move to one line under Done.

## Next

- [ ] Music. Check the keyboard comparisons, listening controls and staff layout on a physical phone. Listen to the sounding animations there too. More kinds are planned: chord tower, gravity, pitch clock, song skyline, living sound.

- [ ] **Review the [six learning prototypes](prototypes/README.md).** Test transfer before selecting a pilot.
- [ ] **Move the other 80 models to the timeline** (settings above, playback below, one control in a lesson model and two at most in an exercise; see `STYLE.md`). Take the ones due soonest in Anki first.
  - ai-agents (18): `call-cost`, `prompt-injection`, `grounded-answer`, `fixed-or-agent`, `current-facts`, `tool-permission`, `finished-wrong`, `tool-turn`, `prompt-cache`, `approve-action`, `first-word`, `stuck-loop`, `use-evidence`, `keep-apart`, `model-choice`, `hand-off`, `compare-versions`, `model-judge`
  - databases (22): `lost-update`, `index-reach`, `log-first`, `cache-age`, `many-queries`, `saved-not-safe`, `cache-key`, `index-cost`, `sorted-files`, `cache-race`, `missing-row`, `index-order`, `maybe-filter`, `cache-only-copy`, `change-queue`, `wrong-guess`, `file-cleanup`, `cache-hits`, `serial-not-fresh`, `deep-pages`, `silent-damage`, `rows-or-columns`
  - distributed-systems (34): `fence`, `replay`, `crash-window`, `unknown-outcome`, `decide-effect`, `pull-work`, `shared-limit`, `block-loop`, `crash-tests`, `split-data`, `lost-copies`, `slowest-call`, `new-leader`, `log-order`, `correct-or-up`, `add-machine`, `shared-fate`, `events-commands`, `circuit-breaker`, `read-overlap`, `queue-or-log`, `fallback`, `other-key`, `honest-load-test`, `two-phase`, `who-runs-code`, `clock-bounds`, `cause-first`, `who-knew-what`, `lying-nodes`, `retry-together`, `idempotency-new-id`, `code-change-retire`, `waiting-lines-workers`
  - python-concurrency (6): `py-not-started`, `py-await-race`, `py-first-error`, `py-thread-timeout`, `py-caught-cancel`, `py-lost-task`
- [ ] **Models for the cards that have none yet.** Each has its idea in `animation_todo` in its `exercises.json`. `python3 formats.py` lists them (`text/1`).

| Deck | Cards without a model |
|---|---|
| Economics | 96 |
| Numbers | 68 |

## Later

- [ ] Fewer words on the board of `fence`. It is a one-off where things on the board are tapped.
- [ ] Check whether sharing these drawings would keep each explanation clear before moving any to `cards/parts.js`: the stack of discs (`cache-age`, `cache-hits`, `cache-race`, `fallback`, `read-overlap`), flags (`fixed-or-agent`, `replay`, `cache-only-copy`), clocks (`all-not-alone`, `old-versions`, `bulk`, `lease`, `skew`).

## Done

- 2026-12-31: every Economics and Numbers lesson and its exercises were rewritten, and their 16 models redrawn around what each one teaches. `economics_opportunity_cost` and `numbers_mean_median` have new models.

- 2026-12-31: all 22 Machine Learning lessons have interactive diagrams. Each has two hands-on exercises and four text questions.

- 2026-12-31: all 16 Python and Go Internals lessons have interactive diagrams. Each has two hands-on exercises and four text questions.

- 2026-12-31: all 20 Security lessons have interactive diagrams. Each has two hands-on exercises and four text questions.

- 2026-12-31: all 25 Designing Software lessons have interactive diagrams. Each has two hands-on exercises and four text questions.

- 2026-12-31: [the animation guide](STYLE.md#design-the-picture-for-the-idea) starts from the learner’s prediction. Choose the drawing and movement that explain the result before looking for reusable parts.

- 2026-12-30: all 28 Running Software lessons have a diagram with one setting. Each card includes two hands-on exercises and four text exercises.

- 2026-12-30: all 7 Data Platforms cards have a picture. Keep new pictures simple: one idea, at most three kinds of things, 3 or 4 steps.

- 2026-12-30: `stamp` has a new scene. The visitors themselves run past the empty shelf to a database with room for three, or wait, or take the old copy.

- 2026-12-30: the back of every question opens with a large "Correct" or "Incorrect". Hands-on questions say what went wrong with the learner's own setup, for every wrong setup. Valid setups that were marked wrong now count, or the question is clearer.

- 2026-12-30: 3D pictures come back by themselves after a phone dropped their drawing memory in the background.

- 2026-12-30: Economics (105 concepts) and Numbers (77), each with 8 hands-on cards. `push.py` refuses to add them beside older notes for the same deck.

- 2026-12-30: slower stepping through the timeline cards. The caption sits above the picture in a space that never changes height, two buttons go one step back or forward, and names of controls look different from the sentence around them.

- 2026-12-30: decks can sit under another parent in your own Anki, set in `~/.config/savoir/decks.json` (see `README.md`).

- 2026-12-30: fewer controls on all 32 timeline cards: one in a lesson model, two at most in an exercise. `cards/models.js` checks it.

- 2026-12-30: harder questions in Music. No question has only two choices. 59 beginner listening questions were rewritten in random keys, and 541 others gained a fourth choice.

- 2026-12-30: the piano keys of the five Music keyboard lessons can be played, with the piano samples. A keyboard shows only the octave or so its question needs, so its keys are wider, and a key sounds as the finger lands.

- 2026-12-30: sounding animations in Music: voice threads, motif, rhythm wheel and the replay of listening exercises. One lever at most.

- 2026-12-30. Added 320 Music cards, including five interactive keyboards and a separate Ear Training subject. App-only cards share the tutor's exclusion tag.

- 2026-12-29: timeline layout for hands-on models, on the 12 due first: `heartbeats`, `idempotency`, `long-wait`, `long-history`, `skew`, `write-conflict`, `lease`, `split-brain`, `health-check`, `what-first`, `all-not-alone`, `old-versions`.
- 2026-12-29: settings are a switch for two values, minus and plus for numbers in order, and a menu for the rest. The timeline now also covers the next 20 cards: `deadlines`, `in-flight`, `ask-around`, `retry`, `bulk`, `stamp`, `code-change`, `waiting-lines`, `never-heal`, `overload-loop`, `fair-line`, `two-saves`, `record-answer`, `stale-read`, `saga`, `run-graph`, `branch-fails`, `stop-clean`, `py-threads-or-processes`, `tool-call`.

- Applied Line to the shared 3D boards. Thin outlines separate objects, with a restrained palette and distinct controls in light and dark mode.

- 2026-12-29: one theme file for the look of all 3D boards. Models name colours instead of writing them.
- 2026-12-29: all 112 models audited. Settings are levers with icons under the board, what a lever changes pops up, boards are cut to their scene, and eight scenes made of plain cubes were rebuilt with real things.
- 2026-12-29: shared props, icons, levers and engines, listed in `STYLE.md`.
