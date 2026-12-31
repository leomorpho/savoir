# Rollback needs current data too

**Rollback is safe only if the old store has every accepted write.** Flipping a read flag back cannot recover data that never reached it.

## The return path

Reads and writes have moved to a new store. A bug appears, so the app goes back to the old one. Watch the orders written after the move.

![Change Copy back between Off and On, then see which orders the app finds after switching back to the old store.](lab:back)

Without a return path, the old store is stale. The new orders still exist, but the app no longer sees them.

A return path can be reverse copying, or a log of writes that can be replayed. Before switching, stop new writes and let the last ones arrive. A short pause is safer than a silent gap.

## Expand, move, contract

First **expand** so old and new code can both work. Then copy the data and move readers and writers in stages. **Contract**, by removing old paths, only after checking.

At each switch, one store must be the **authority**: the place whose writes count. Two stores must never accept conflicting writes on their own.

Old code must also understand the new data. Decide how long rollback stays possible. After that window, a fix moves forward instead of back.
