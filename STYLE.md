# How to write a concept

A concept is one idea and one Anki card. If it does not teach, leave it out.

## Rules

1. **The idea first, the product last.** Teach the idea with neutral names (Website, Orders, Billing). A lesson may end with one section called `## In <product>` that shows how a real tool handles it. Questions test the idea, never the product.
2. **Understanding, not arithmetic.** Ask what happens and why. No sums or trivia.
3. **Get to the point.** Open with the rule. Use short sentences and everyday words, and explain a term when it first appears.
4. **Let the learner change something.** A model has a few settings, and changing one changes the result. If nothing worth changing exists, use an ordinary question.
5. **One question per review.** The learner answers, presses Show answer, and rates. No scores, no "play again", no way to get stuck.
6. **About 30 seconds per exercise**, 60 at most.
7. **Every exercise works as plain text.** AI tutors and reviewers read the text and never see the model.

## On the board

- Green worked. Red failed. White is waiting. Amber is too many. Blue is a setting you can change. Colours have no other meaning.
- Tap a thing to change it. A label must never look like a button.
- Keep words to a minimum.
- It has to work on a small phone, in light and dark mode.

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
- The rules come first, as pure functions, so that `checks/content.js` can try every setting. Then the questions, then the drawing.
- What the lesson says must be what the model does. Add a check for each claim.

`classic/1` is the older format. It stays valid, so concepts can move one at a time. `python3 formats.py` shows which concept uses which. A change to a format that existing concepts would fail gets a new version number.

## Adding or changing a concept

1. Write `lesson.md` and `exercises.json`. Read them without a model: if they make no sense, the concept is not ready.
2. Write `model.js`. Copy `concepts/retry`.
3. Register the model in `cards/lab.js`, and put the concept in `ORDER` in `build.py`.
4. After any change to JavaScript, raise `version` in `cards/card.js` and add the old file name to `OLD_MEDIA` in `push.py`. A running Anki keeps the script it already loaded.
5. Run `./check.sh`, then look at the screenshots in `build/`, light and dark. The checks do not see an ugly or confusing card.
6. Check facts about a product against its own documentation, and link the page in the pull request.

Never rename a concept's folder or an exercise's `id`: people's review history hangs on them.
