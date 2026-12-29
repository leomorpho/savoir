# Every index is paid for

**Every index adds work to writes and takes space, whether or not any query uses it.** Keep the ones that earn their cost.

## Where the cost is

An **index** is a sorted copy of some values that points back to the rows. The database keeps it correct by itself.

So one new row means one write to the table and one to each index. Changing an indexed value means changing its index too, and some updates touch indexes even more widely.

Indexes also take disk space, make backups bigger, and compete for memory with data you actually read.

## Why it goes unnoticed

A helpful index shows at once: a slow query becomes fast. The cost is spread thinly over every write. Each new index seems free, until there are a dozen.

## What to do

- Find indexes that no query searches, over a long enough stretch to include rare jobs, and drop them.
- Keep those that enforce a rule, such as "no two users share an email", even if nothing searches them.
- If only a few rows are ever searched for, index only those. This is a **partial index**. It is small, and many writes never touch it.


![Four inserted jobs send a copy to every index that must hold them. Change which indexes stay and what the waiting-job index covers: the unused one's entries turn amber, and a search without its index turns red.](lab:trace)

## In PostgreSQL

`CREATE INDEX ... WHERE` makes a partial index. The view `pg_stat_user_indexes` counts scans of each index in `idx_scan`. An update that changes no indexed column can often avoid new index entries (a heap-only tuple update), if the page has room.
