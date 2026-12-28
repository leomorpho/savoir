# For AI contributors

If a file `PRIVATE.md` exists here, read it first. It is the maintainer's own notes and not part of the repository: never quote it in a commit, an issue or a file.

Read `STYLE.md` before writing anything, and `concepts/retry` as the example. `CONCEPTS.md` says what exists and what is next.

- Work on one concept per change. Teach the idea with neutral names; a product appears only in a last `## In <product>` section.
- Check product facts against the product's own documentation. Do not write them from memory.
- Write your own words. Never copy text or figures from books, courses or articles.
- Run `./check.sh`, then look at the screenshots in `build/` in light and dark. Passing checks do not mean the card is clear.
- Do not commit decks, images or anything in `build/`.
- Keep it small: no new dependencies, settings or layers without a reason a reader can see.
