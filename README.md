# Savoir

Study software and music with short lessons and rotating exercises. On hands-on cards, change a setting and watch the result.

They still work like Anki. The first time you see a card, it shows a one-page lesson. After that, each review asks one question, you press **Show answer**, and you rate yourself.

## Decks

| Deck | What you learn | State |
|---|---|---|
| [Distributed Systems](decks/distributed-systems) | how distributed systems fail, and what keeps them working | 62 hands-on cards |
| [Python](decks/python-concurrency), an optional subdeck of Distributed Systems | what surprises people when a Python service does many things at once | 7 hands-on cards |
| [Databases](decks/databases) | how databases and caches keep, change and find data, and where they surprise you | 24 hands-on cards |
| [AI Agents](decks/ai-agents) | how programs built on language models work, fail and get attacked | 19 hands-on cards |
| [Data Platforms](decks/data-platforms) | how sales become reports and how results reach a support team | 7 text cards |
| [Running Software](decks/running-software) | how to plan capacity, control costs, find failures and recover | 28 text cards |
| [Designing Software](decks/designing-software) | how to choose boundaries, change interfaces and test migrations | 25 text cards |
| [Security](decks/security) | how to limit access, protect data and respond to incidents | 20 text cards |
| [Python and Go Internals](decks/language-internals) | how scheduling, memory and runtime rules affect services | 16 text cards |
| [Machine Learning](decks/machine-learning) | how to train, evaluate and serve models | 22 text cards |

All 230 software cards work as text. The first four decks also include interactive models on all 112 cards.

| World deck | What you learn | State |
|---|---|---|
| [Economics](decks/economics) | how prices, money, growth, work, housing and investing work, and what people get wrong about them | 8 hands-on cards, 97 text cards |
| [Numbers](decks/numbers) | how to read figures about people, health, income, energy, nature and climate | 8 hands-on cards, 69 text cards |

[Music](decks/music) has 320 cards in seven subjects. Compare voicings on playable keyboards, practise 2,000 listening prompts and read staff notation. The [music build](decks/music#build) needs a local media library.

## Get a deck

You need [uv](https://docs.astral.sh/uv/), Node and pnpm.

```bash
pnpm install
uv run --with genanki --with markdown python build.py distributed-systems
```

For a different deck, replace `distributed-systems` with its folder name from the table. Then import `build/distributed-systems/distributed-systems.apkg` into Anki.

To update a deck you already have, build it again, keep Anki open with the AnkiConnect add-on and run `python3 push.py distributed-systems`. It updates the text and models, leaves your schedule alone, then syncs. New concepts are added as new cards in the deck. It stops without changing anything if it cannot tell which note is which. You can move or reorder the cards; updates still reach them. To keep decks under another parent in your own Anki, write it in `~/.config/savoir/decks.json`, for example `{"Software": "Work::Software"}`, and build again. Some decks group subjects into subdecks you can study or pause separately.

## What is where

| Path | What it holds |
|---|---|
| `decks/<deck>/README.md` | what the deck covers and what comes next |
| `decks/<deck>/concepts/<concept>/` | one idea in `lesson.md` and `exercises.json`, plus `model.js` and `check.js` for hands-on cards |
| `decks/<deck>/deck.json`, `deck.js` | the deck's name, version, order and subjects, and its models |
| `cards/` | the Anki card and the 3D board that all decks share. `cards/theme.js` is how it all looks |
| `TODO.md` | where the work stands and what is next |
| `STYLE.md` | how to write a concept or start a deck |

`decks/distributed-systems/concepts/retry` is the example to copy.

## Improve it

Fix a sentence, add an exercise, propose a concept or start a deck. Read [STYLE.md](STYLE.md) first, and run `./check.sh <deck>` before you open a pull request. Using an AI is fine: point it at this repository, `AGENTS.md` tells it what to do.

If you only want to report something unclear, open an issue with the name of the card.

## License

Decks (`decks/**/*.md`, `decks/**/*.json`): [CC BY-NC-SA 4.0](LICENSE-CONTENT). Code: [AGPL-3.0](LICENSE).
