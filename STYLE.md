# How to write a concept

A concept is one idea. If it does not teach, leave it out.

## Rules

1. **The idea first, the example last.** Teach the idea in neutral terms. In a technical deck, a lesson may end with one section called `## In <product>` that shows how a real tool handles it. Questions test the idea, never the product.
2. **Understanding, not arithmetic.** Ask what happens and why. No sums or trivia.
3. **Get to the point.** Open with the rule. Use short sentences and everyday words, and explain a term when it first appears.
4. **Let the learner change something.** A model has a few settings, and changing one changes the result. If nothing worth changing exists, use an ordinary question.
5. **One question per review.** The learner answers, presses Show answer, and rates. No scores, no "play again", no way to get stuck.
6. **About 30 seconds per exercise**, 60 at most.
7. **Every tutor exercise works as plain text.** AI tutors read the text and never see the model. If the skill itself requires sound or a visual, mark the card app-only.

## Design the picture for the idea

Start from a learner's prediction. Sketch what would make them reconsider it. Choose a representation where the mistaken prediction and the real outcome look different. Only then look for useful parts.

- Show the quantity or relationship directly. Draw two cost paths crossing, a gap in a stream of tokens, or the same population counted on either side of a moving threshold.
- Make each transition explain something. If a loan changes hands, show whose payment changes. If a test misses a case, show the branch it never takes.
- Build new shapes, diagrams and movement for the subject whenever that makes the explanation clearer. A simple control can drive a detailed picture.
- Cover the caption for a moment. Can you see what changed and why? Compare neighbouring cards. If exchanging their labels would make them interchangeable, rethink the representation. Keep a familiar layout when comparing the same thing across cases is the point.
- Check the simplest and most surprising cases in both themes. Use the caption to name the implication of what just happened.

## The common mistake

Every concept is built around the thing people usually get wrong. Name that wrong belief before you write anything.

- Set up a situation where the wrong belief gives a tempting answer, and let the learner fall for it. Then show why it fails.
- The trap is in the idea, never in the wording. A learner who understands the idea must not be caught by a clever sentence.
- A wrong choice in a question is something people really believe. Say why it is wrong.
- Give four choices, close to each other; three only when no fourth is plausible, never two. The question never names or hints at the answer. The limit on settings is for models, not for questions.
- If nobody gets the idea wrong, it probably does not need a card.

## When a picture helps

Name what the learner can see or try that the words leave hidden. If nothing comes to mind, keep the text. Use a still for structure, steps for changes over time, controls for cause and effect, and depth only when changing the view teaches something.

In a lesson, let the learner explore. In recall, hide revealing pictures until the answer. In application, try a new case where the same mistake has a visible consequence. Give the reason for the first failure. Test later with the picture removed. See the [prototype guide](prototypes/README.md) for examples and how to use feedback.

## How many cards

**One card per concept.** Add a second only for a separate mistake that the first card does not touch. It is easier to add a card later than to remove one. A second card is its own folder in `concepts/`.

- Exercises that rotate on one card test the same idea from different sides, and are about equally hard.
- A card comes after everything it builds on.
- The first review should feel doable right after the lesson, and still take some thought. If the answer can be read off the question, it is too easy.

Nobody can judge the size of a card in advance. Make a good guess, then let the ratings decide:

| What the ratings show | What to do |
|---|---|
| "Again" twice in the first three reviews | too big: split it, or teach the missing piece first |
| "Easy" in the first two reviews | too small: merge it with another card |
| Missed only after a long gap | fine, that is ordinary forgetting |

## On the board

Use Line for shared diagrams when it helps the reader follow the scene. Keep the background plain and give objects a thin ink outline. Use depth where it clarifies position or movement. Keep controls visually distinct from labels in light and dark mode.

- Green worked. Red failed. White is waiting. Amber is too many. Blue is a setting you can change. Colours have no other meaning. When two people or items must be told apart, give each its own colour, such as purple and cyan.
- New and reworked models use the timeline (below). In the older models, put settings below the board with an icon and a name. Show short choices side by side, with the current choice pressed. For longer lists, show the current value and one dot per choice. Moving one changes something on the board at once, before any run. Tap a thing on the board itself only when the thing *is* the setting; it then carries a small turning arrow. A label must never look like a button.
- Show the cause, not a word for it: things move, pile up, fall off or get lost. Anonymous cubes and boxes of text teach nothing.
- Use a thing or an icon instead of a word when nobody has to guess: a clock, a lock, a flag. For an idea that no icon clearly shows, keep the word.
- Keep words to a minimum: about six labels, one to four words each. Put them clear of objects, or they vanish in dark mode.
- The result line says what happened in this run. A ✓ never stands before something that reads as a failure, unless the task asked for that failure.
- It has to work on a small phone, in light and dark mode.

## The timeline

The approved layout for hands-on models. Named settings sit above the scene, then one caption. Below the scene sit a slider over the steps, and a play button between two buttons that go one step back or forward. The caption is above so that a finger on the slider does not cover it, and its space stays three lines high so that nothing moves. `cards/play.py` checks this at phone width.

- `model.js` exports `settings(s, opts)` and `timeline(g, c, opts)` in place of `board` and `result`. The rules, tasks and figures stay as they are.
- `steps(result, ok, first caption, events)` in `cards/steps.js` takes one function per step. Each changes the scene and returns its caption. The last caption is the verdict.
- A step gets `animate`. When it is false, put things straight where they end up. The slider rebuilds the scene from the start, so a step never relies on an earlier animation having played.
- Captions say what happened and why, in one or two short sentences, at most three lines on a phone. The first one says what to watch.
- **Mark the name of a control or a choice with `<kbd>`** wherever a sentence uses it: "Set <kbd>Own workers</kbd> to <kbd>Payments</kbd>." Without it the sentence reads like a mistake. The plain texts for readers without the model (`a`, `see` and the figure description) carry no marks. Pick names that also read well there, and say where to look: "in the diagram above". `cards/models.js` checks names after "set", "change", "choose" and "raise".
- Put labels on the plain background. Pale letters vanish on a pale slab in dark mode, and tall things hide what stands behind them.
- The values choose the control: two make a switch, numbers in order get minus and plus, anything else is a menu. Write short names (`Stops`, not `The worker stops`) and let the first caption explain them.
- `choices`, `options`, `toggle` and `numbers` in `cards/steps.js` write one setting. A fourth item adds `{at: n}` when it is one place in a list, or `{keep: true}` when it is a guess that must not reset the scene.
- **Every wrong setup gets its own reason.** The back opens with a box: right or wrong, what went wrong with the learner's setup, and the answer. The reason is the last caption of the learner's run. When that caption sounds like success, or does not say why the question is missed, `model.js` exports `miss`, with one function `(s, c)` for each task that returns the text. Models in the older layout need it for every wrong setup. `cards/models.js` and `cards/play.py` try them all.
- **A setup that does what the question asks must count as right.** If it misses the point of the card, the question lacks a condition: add it.
- **One setting in a lesson model, two at most in an exercise.** Each model answers one question; a second idea gets its own small model. Name the visible settings in `show` and end `settings` with `shown(fields, s)`. The round fixes the rest, and the question or the first caption says how. `cards/models.js` checks the limit.

Copy `decks/distributed-systems/concepts/lease`.

## The parts to build from

These parts are optional. Keep a custom drawing in its concept while its meaning is specific to that lesson. Share it when other lessons benefit from the same visual behaviour.

| File | What it gives |
|---|---|
| `cards/theme.js` | **the look**: every colour, the material, the light, corners, motion, and the look of labels, levers and the button. Another style is another version of this one file; `THEME=<file> ./check.sh <deck>` tries one |
| `cards/controls.js` | Chooses between short visible options and the compact levers. |
| `cards/stage.js` | the board: camera, clock, movement (`move`, `hop`, `shake`, `tint`), basic shapes (`slab`, `rack`, `person`, `ball`, `disc`, `link`) and `label` |
| `cards/parts.js` | props: `brick`, `tile`, `database`, `page`, `clock`, `flag`, `padlock`, `cross`, `meter`, and `badge` for an icon on the board |
| `cards/icons.js` | the icon set. `icons` in a deck's `deck.js` says which lever name gets which icon |
| `cards/timeline.js`, `cards/steps.js` | settings, playback and the steps of a timeline model |
| `cards/act.js` | `staged`, the engine of the older models: levers, one run at a time, a clean board after each change, and a small pop of whatever a lever changed |
| `cards/levers.js` | the levers alone, for a board with its own engine |

A model never writes a colour as a number. It uses a name from `C`, such as `C.blue` or `C.mute`, so that one change in `theme.js` reaches every card.

A board is cut to the height its scene needs. If a run ends lower than the scene before it, export `room` from `model.js`: the extra part of the board's height.

## Format `interactive/1`

`lesson.md`
- Opens with at most 45 words, with the rule in **bold**. At most 320 words in total.
- Has at least one model, on its own line: `![description](lab:name)`. The description says what the model shows and what can be changed. It replaces the model wherever 3D is missing.

`exercises.json`
- At least two hands-on exercises (`"task"` names the one in `model.js`), each with:

| Key | What it holds |
|---|---|
| `q` | the question, complete without the model |
| `a` | the answer |
| `why` | the reason, at most 45 words |
| `see` | what the model shows, what can be changed and what happens, in 25 to 90 words |

- Ordinary exercises can be mixed in: `mcq`, `multi_select`, `match`, `find_error` and `qa`.

`model.js`
- The rules come first, as pure functions, so that `checks/content.js` can try every setting. Then the questions, then the drawing, and the text of its one button.
- A finished run ends with exactly one green or red result, so that everyone sees it is over.
- At most half of all setups may solve a task, and it never starts solved. If switching everything on always wins, a real cost is missing.
- Words on the board never cover each other. The checks look for this.

`check.js`
- `settings(s)`: every setup the learner can reach in round `s`. `claims`: what the lesson says about the model, as `[text, true or false]`, worked out from the rules. What the lesson says must be what the model does.

## Format `animated/1`

A text concept whose lesson has a sounding animation: one play button, a slider, one caption and at most one lever. The picture and the sound come from one score, so they cannot disagree. Use it when hearing or seeing the change says more than the words.

- `lesson.md` shows it on its own line: `![description](anim:name)`, 15 words or more, for readers without the script.
- `exercises.json` holds its settings under `"animations"`. The rest is as in `text/1`, without `animation_todo`.
- `cards/player.js` and `cards/sound.js` are shared. A deck brings its own kinds of picture and exports `animate` from `deck.js`. See `decks/music/anim`.

## Format `text/1`

A card without a model yet. The lesson follows the same length and opening rules. `exercises.json` has at least three ordinary exercises, and two extra keys:

| Key | What it holds |
|---|---|
| `mistake` | the wrong belief the card is built around |
| `animation_todo` | what a later model would show, and what the learner could change |

When the model is written, the concept moves to `interactive/1` and keeps its exercise ids.

`classic/1` is the older format. It stays valid, so concepts can move one at a time. `python3 formats.py` shows which concept uses which. A change to a format that existing concepts would fail gets a new version number.

## Adding or changing a concept

1. Write `lesson.md` and `exercises.json`. Read them without a model: if they make no sense, the concept is not ready.
2. Write `model.js` as a timeline. Copy `decks/distributed-systems/concepts/lease`.
3. Add the model to the deck's `deck.js`, and the concept to `concepts` in its `deck.json`, in the order it should be learned, and to one subject in `subjects`.
4. After any change to JavaScript, raise `version` in the `deck.json` of every deck it affects. A change in `cards/` affects all of them. A running Anki keeps the script it already loaded.
5. While you work on one card, `python decks/<deck>/checks/cards.py play:<concept>` plays only that one. At the end run `./check.sh <deck>`, then look at the screenshots in `build/<deck>/`, light and dark. The checks do not see an ugly or confusing card.
6. Check facts about a product against its own documentation, and link the page in the pull request.

Never rename a concept's folder or an exercise's `id`, or change the ids in `deck.json`: people's review history hangs on them. A concept's name must be unique across all decks.

## Starting a deck

1. Create `decks/<deck>/` with a `README.md` that lists the concepts on one page. Agree on that list before writing any.
2. Add `deck.json` (copy one, with two new random ids) and `deck.js`. Give every concept one subject in `subjects`. Each subject becomes a subdeck in Anki, so that people can study or pause it alone.
3. Finish one concept, study it for a while, then write the next.


## App-only cards

Set `"app_only": true` in a concept’s `exercises.json` when the tutor cannot test the skill from text alone. It applies to the entire note and all its rotating exercises. Optional illustrations or sound alone do not require it.

The same boolean in `deck.json` supplies a default. An entry such as `"subject_options": {"04 Ear Training": {"app_only": true}}` overrides that default for a subject. A concept wins over both. An explicit `false` switches it off.

The package and updater use Anki's `app-only` tag. The tutor skips these notes. Without a declaration at any level, new cards get no exclusion and existing tags are left alone. The flag is metadata, outside the four note fields.
