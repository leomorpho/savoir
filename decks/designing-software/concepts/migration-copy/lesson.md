# Backfill must not overwrite the present

**A live copy must account for writes that race with the history copy.** Progress alone does not prove that the new store holds current data.

## Capture before copying

Start durable capture of new changes before copying history (the backfill). Otherwise a write can fall between the two. A shared log position must define where history ends and new changes begin.

Writing two stores directly from application code can fail halfway. Prefer a change log that can be replayed, and expect repeats and delays.

## Copy safely

Copy in small chunks that can restart, at a limited speed. Protect new data with source versions. Choose what the <kbd>New store accepts</kbd> and follow the late copy of a deleted order.

![A copier carries version 4 of an order while the order is deleted at the source. Choose whether the new store accepts every write, only newer versions, or also keeps a mark for deletes.](lab:race)

A version check can refuse an old copy only while something with a newer version is stored. A delete therefore needs to leave a **delete mark** (often called a tombstone).

Before switching reads, compare counts, keys and values at an agreed point. Equal counts can hide wrong values.
