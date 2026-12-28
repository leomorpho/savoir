# Systems Lab

An Anki deck about how distributed systems fail, and what keeps them working. You learn by changing a small 3D model and watching what happens: set how often each service retries, take the database down, send an order, count the calls.

Each card is one small step. The first time, it shows a one-page lesson. After that, each review asks one question, you press **Show answer**, and you rate yourself as usual.

The deck teaches ideas, not products. Each lesson can end by showing the idea in one real tool, such as Temporal.

This is an early version: one concept has the full hands-on style, and four are older cards waiting to be rebuilt. [CONCEPTS.md](CONCEPTS.md) lists them and what comes next.

## Get the deck

You need [uv](https://docs.astral.sh/uv/), Node and pnpm.

```bash
pnpm install
uv run --with genanki --with markdown python build.py
```

Then import `build/systems-lab.apkg` into Anki.

If it is already installed, keep Anki open with the AnkiConnect add-on and run `python3 push.py` instead. It updates the text and models, leaves your schedule alone, then syncs. You can move or reorder the cards; updates still reach them.

## What is where

| Path | What it holds |
|---|---|
| `concepts/<name>/lesson.md` | the lesson |
| `concepts/<name>/exercises.json` | the exercises, all in plain text |
| `concepts/<name>/model.js` | the interactive model: its rules, questions and drawing |
| `cards/` | the Anki card and the 3D board that all concepts share |
| `check.sh` | builds the deck and checks everything, in about 30 seconds |

`concepts/retry` is the example to copy.

## Improve it

Fix a sentence, add an exercise or propose a concept. Read [STYLE.md](STYLE.md) first, and run `./check.sh` before you open a pull request. Using an AI is fine: point it at this repository, `AGENTS.md` tells it what to do.

If you only want to report something unclear, open an issue with the name of the card.

## License

Lessons and exercises (`concepts/**/*.md`, `concepts/**/*.json`): [CC BY-NC-SA 4.0](LICENSE-CONTENT). Code: [AGPL-3.0](LICENSE).
