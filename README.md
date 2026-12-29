# Savoir

Anki decks you learn by doing. Instead of only reading about an idea, you change a small 3D model and watch what happens.

They still work like Anki. The first time you see a card, it shows a one-page lesson. After that, each review asks one question, you press **Show answer**, and you rate yourself.

## Decks

| Deck | What you learn | State |
|---|---|---|
| [Distributed Systems](decks/distributed-systems) | how distributed systems fail, and what keeps them working | 62 hands-on cards |
| [Python](decks/python-concurrency), an optional subdeck of Distributed Systems | what surprises people when a Python service does many things at once | 7 hands-on cards |
| [Databases](decks/databases) | how databases and caches keep, change and find data, and where they surprise you | 24 hands-on cards |
| [AI Agents](decks/ai-agents) | how programs built on language models work, fail and get attacked | 19 hands-on cards |

All 112 cards are hands-on and also work as plain-text questions. Every deck uses the same card and the same style.

## Get a deck

You need [uv](https://docs.astral.sh/uv/), Node and pnpm.

```bash
pnpm install
uv run --with genanki --with markdown python build.py distributed-systems
```

Then import `build/distributed-systems/distributed-systems.apkg` into Anki.

To update a deck you already have, build it again, keep Anki open with the AnkiConnect add-on and run `python3 push.py distributed-systems`. It updates the text and models, leaves your schedule alone, then syncs. New concepts are added as new cards in the deck. It stops without changing anything if it cannot tell which note is which. You can move or reorder the cards; updates still reach them. Each deck is split into subjects, and each subject is a subdeck you can study or pause alone.

## What is where

| Path | What it holds |
|---|---|
| `decks/<deck>/README.md` | what the deck covers and what comes next |
| `decks/<deck>/concepts/<concept>/` | one idea: `lesson.md`, `exercises.json`, `model.js` and its `check.js` |
| `decks/<deck>/deck.json`, `deck.js` | the deck's name, version, order and subjects, and its models |
| `cards/` | the Anki card and the 3D board that all decks share |
| `STYLE.md` | how to write a concept or start a deck |

`decks/distributed-systems/concepts/retry` is the example to copy.

## Improve it

Fix a sentence, add an exercise, propose a concept or start a deck. Read [STYLE.md](STYLE.md) first, and run `./check.sh <deck>` before you open a pull request. Using an AI is fine: point it at this repository, `AGENTS.md` tells it what to do.

If you only want to report something unclear, open an issue with the name of the card.

## License

Decks (`decks/**/*.md`, `decks/**/*.json`): [CC BY-NC-SA 4.0](LICENSE-CONTENT). Code: [AGPL-3.0](LICENSE).
