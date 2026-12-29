# Page 5,000

**Skipping rows is not free: to show a deep page, the database still has to produce and discard the rows before it. Continue after the last row seen instead.**

## Skipping

The usual way is "sort, skip so many rows, take 20". Only 20 come back, but the skipped rows were still worked through. The first pages are quick. Deep pages get slower and slower.

It also counts positions, and positions move. If a row is added at the top between two page views, everything shifts down and one row is shown twice. If a row is removed, one is never shown.

## Continuing

Remember the sort value of the last row shown, and ask for the 20 rows that come after it. With an index in that order, the database jumps straight there, at any depth. Rows added or removed above do not shift your place.

The sort must give every row its own place. If several rows can share a time, add the row's ID to break the tie, and remember both.

## The price

There is no jumping to page 300, because you need the row just before it. This suits "next" and "load more".


![Twelve rows in sort order, the read ones grey. Choose a fixed frame by count or a pin on the last row read, then insert, delete or tie a row: a repeated or missed row turns red.](lab:trace)

## In PostgreSQL

Rows skipped by `OFFSET` are still computed in the server. To continue instead, compare both values together, as in `(created_at, id) < (...)`, with a matching `ORDER BY` and `LIMIT`, backed by an index on those columns.
