# Where we are

Keep this current: update it in the same change as the work. Finished things move to one line under Done.

## Next

- [ ] **Review the [six learning prototypes](prototypes/README.md).** Test transfer before selecting a pilot.
- [ ] **Models for the cards that have none yet.** Each has its idea in `animation_todo` in its `exercises.json`. `python3 formats.py` lists them (`text/1`).

| Deck | Cards without a model |
|---|---|
| Running Software | 28 |
| Designing Software | 25 |
| Machine Learning | 22 |
| Security | 20 |
| Language Internals | 16 |
| Data Platforms | 7 |

## Later

- [ ] Fewer words on the wordiest boards: `never-heal`, `what-first`, `write-conflict`, `bulk`, `fence`. They are one-offs where things on the board are tapped.
- [ ] Move props that several cards still draw themselves into `cards/parts.js`: the stack of discs (`cache-age`, `cache-hits`, `cache-race`, `fallback`, `read-overlap`), flags (`fixed-or-agent`, `replay`, `cache-only-copy`), clocks (`all-not-alone`, `old-versions`, `bulk`, `lease`, `skew`).

## Done

- Applied Line to the shared 3D boards. Thin outlines separate objects, with a restrained palette and distinct controls in light and dark mode.

- 2026-12-29: one theme file for the look of all 3D boards. Models name colours instead of writing them.
- 2026-12-29: all 112 models audited. Settings are levers with icons under the board, what a lever changes pops up, boards are cut to their scene, and eight scenes made of plain cubes were rebuilt with real things.
- 2026-12-29: shared props, icons, levers and engines, listed in `STYLE.md`.
