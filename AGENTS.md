# For AI contributors

This repository is Savoir, the shared home for interactive study decks.

If a file `PRIVATE.md` exists here, read it first. It is the maintainer's own notes and not part of the repository: never quote it in a commit, an issue or a file.

Read `STYLE.md` before writing anything, and `decks/distributed-systems/concepts/retry` as the example. Each deck's `README.md` says what exists and what is next.

- Work on one concept per change. Teach the idea with neutral terms; a product appears only in a last `## In <product>` section.
- Check product facts against the product's own documentation. Do not write them from memory.
- Write your own words. Never copy text or figures from books, courses or articles.
- Run `./check.sh <deck>`, then look at the screenshots in `build/<deck>/` in light and dark. Passing checks do not mean the card is clear.
- `cards/` is shared by all decks. Nothing in it may know about one deck or one model.
- Do not add "Co-Authored-By" or other AI credit lines to commits.
- Do not commit built decks, images or anything in `build/`.
- `TODO.md` says where the work stands. Read it first, and update it in the same change as the work.
- Colours, material, light and motion live in `cards/theme.js` only. `STYLE.md` lists the shared props and engines.
- Keep it small: no new dependencies, settings or layers without a reason a reader can see.
