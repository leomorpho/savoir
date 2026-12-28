# How to write a concept

A concept is one idea. If it does not teach, leave it out.

## Rules

1. **The idea first, the example last.** Teach the idea in neutral terms. In a technical deck, a lesson may end with one section called `## In <product>` that shows how a real tool handles it. Questions test the idea, never the product.
2. **Understanding, not arithmetic.** Ask what happens and why. No sums or trivia.
3. **Get to the point.** Open with the rule. Use short sentences and everyday words, and explain a term when it first appears.
4. **Let the learner change something.** A model has a few settings, and changing one changes the result. If nothing worth changing exists, use an ordinary question.
5. **One question per review.** The learner answers, presses Show answer, and rates. No scores, no "play again", no way to get stuck.
6. **About 30 seconds per exercise**, 60 at most.
7. **Every exercise works as plain text.** AI tutors and reviewers read the text and never see the model.

## Steps

A concept is taught in one to three steps, and each step is its own Anki card. Anki schedules a whole card, so a card should have one difficulty.

- **One new thing per step.** Everything else in it was taught in an earlier card or is common knowledge. If a question needs two new ideas, it is two steps.
- A usual order: see what happens, then choose the right setup, then recognise the problem in an unfamiliar case.
- **Exercises that rotate on one card are equally hard** and test the same thing. A harder one belongs to the next step.
- A step comes after everything it builds on, in its concept and in the deck.
- The first review should feel doable right after the lesson, and still take some thought. If the answer can be read off the question, the step is too small.

Nobody can judge the size of a step in advance. Make a good guess, then let the ratings decide:

| What the ratings show | What to do |
|---|---|
| "Again" twice in the first three reviews | too big: split it, or teach the missing piece first |
| "Easy" in the first two reviews | too small: merge it with the next step |
| Missed only after a long gap | fine, that is ordinary forgetting |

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
- The rules come first, as pure functions, so that `checks/content.js` can try every setting. Then the questions, then the drawing, and the text of its one button.
- What the lesson says must be what the model does. Add a check for each claim.

`classic/1` is the older format. It stays valid, so concepts can move one at a time. `python3 formats.py` shows which concept uses which. A change to a format that existing concepts would fail gets a new version number.

## Adding or changing a concept

1. Write `lesson.md` and `exercises.json`. Read them without a model: if they make no sense, the concept is not ready.
2. Write `model.js`. Copy `decks/distributed-systems/concepts/retry`.
3. Add the model to the deck's `deck.js`, and the concept to `concepts` in its `deck.json`, in the order it should be learned.
4. After any change to JavaScript, raise `version` in the `deck.json` of every deck it affects. A change in `cards/` affects all of them. A running Anki keeps the script it already loaded.
5. Run `./check.sh <deck>`, then look at the screenshots in `build/<deck>/`, light and dark. The checks do not see an ugly or confusing card.
6. Check facts about a product against its own documentation, and link the page in the pull request.

Never rename a concept's folder or an exercise's `id`, or change the ids in `deck.json`: people's review history hangs on them. A concept's name must be unique across all decks.

## Starting a deck

1. Create `decks/<deck>/` with a `README.md` that lists the concepts on one page. Agree on that list before writing any.
2. Add `deck.json` (copy one, with two new random ids) and `deck.js`.
3. Finish one concept, study it for a while, then write the next.
