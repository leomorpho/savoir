# A rollout is a controlled experiment

**Expose a few first, and require evidence before more.** A deploy command that succeeds only proves that it ran.

## How it works

A **canary** is a small group that gets the new version first. A **gate** decides whether the rest follow. This release crashes devices. Watch what reaches the gate.

![Change what opens the gate. Three canary devices get a release that crashes two of them, which then cannot report anything.](lab:canary)

A crashed device reports no error. Count the healthy reports you expect, and keep silent devices in the count.

## What to check

- Set rules to promote, pause or roll back before the start. Watch errors, delay, correctness and missing reports, across different hardware.
- A **rolling update** needs spare capacity. **Blue-green** keeps two environments and switches traffic, at double capacity.
- Old and new versions run side by side. Add the new data form, let both work, switch, and only then remove the old one.
- Rollback needs data the old version can still read, not only the old program.
- A tool that deletes whatever is not on its list must refuse an empty list.
