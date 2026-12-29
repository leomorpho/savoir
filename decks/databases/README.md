# Databases

The Software subdeck for databases and caches.

What goes wrong when many people change data at once, how a database keeps what it confirmed, why queries get slow, and what a cache really promises. The deck teaches ideas, not products: a lesson can end by showing the idea in one real tool, such as PostgreSQL.

This is the whole deck on one page: 24 concepts, one card each, built around the mistake people usually make (see [STYLE.md](../../STYLE.md)). It builds on [Distributed Systems](../distributed-systems), which covers write skew, cache stampedes, copies that lag and splitting data over machines.

**Subjects:** every heading below is a subject, and a subdeck in Anki.

**Status:** ✅ all 24 cards are hands-on. Every exercise also works as plain text.

## Changing data at the same time

| # | Concept | The idea | The common mistake | In a real tool |
|---|---|---|---|---|
| 1 | ✅ Lost updates | Two people read the same value and save their own result. The second save wipes out the first. | Both saves succeeded, so both changes are in. | PostgreSQL: row locks and isolation levels |
| 2 | ✅ All or nothing is not alone | All-or-nothing says nothing about what others change in between. | Inside a transaction the data holds still. | PostgreSQL: Read Committed and Repeatable Read |
| 3 | ✅ Locking what is not there | Locking the rows you found cannot stop a new row that breaks the rule. | I locked every row I checked, so the rule holds. | PostgreSQL: exclusion constraints |
| 4 | ✅ In order is not up to date | A result that fits some order can still be out of date. | The strongest isolation level always returns the latest data. | PostgreSQL: reads on a standby |
| 5 | ✅ The reader that holds up cleaning | An old open transaction stops the cleanup of old rows for everybody. | A transaction that only reads harms nobody. | PostgreSQL: vacuum |
| 6 | ✅ A quick change that stops everything | A change waiting for its lock makes everyone behind it wait too. | The change takes a millisecond, so it is harmless. | PostgreSQL: lock timeout |

## Keeping data safe on disk

| # | Concept | The idea | The common mistake | In a real tool |
|---|---|---|---|---|
| 7 | ✅ The log comes first | A confirmed change is in the log. The table file catches up later. | Confirmed means the table file was updated. | PostgreSQL: write-ahead log and checkpoints |
| 8 | ✅ Written is not yet safe | A write passes through memory on its way to the disk. | The write call succeeded, so it is on the disk. | PostgreSQL: asynchronous commit |
| 9 | ✅ Two ways to store | Favour reads, writes or space. Not all three. | One way of storing is simply faster. | RocksDB: compaction styles |
| 10 | ✅ Deleting makes more to store | In a store that only adds files, a delete is one more thing to store. | Deleting frees space at once. | Cassandra: tombstones |
| 11 | ✅ No, or maybe | A small filter can say "surely not" or "maybe", never "yes". | The filter says yes, so the key is there. | RocksDB: filters per file |
| 12 | ✅ Damage that says nothing | Bad data stays unnoticed until someone reads it. | A working disk would tell us if data went bad. | ZFS: scrub |

## Finding data

| # | Concept | The idea | The common mistake | In a real tool |
|---|---|---|---|---|
| 13 | ✅ What an index is good at | An index finds a few rows fast. For many rows, reading everything is cheaper. | There is an index, so the query should use it. | PostgreSQL: scan types |
| 14 | ✅ Every index is paid for on every write | Every index is paid for on every write. | An extra index can only help. | PostgreSQL: partial indexes |
| 15 | ✅ The order of columns in an index | An index on several columns works from the left. | An index on A and B helps a search on B alone just as much. | PostgreSQL: multicolumn indexes |
| 16 | ✅ The plan rests on a guess | The database picks a plan from a guess about how many rows match. | A query that became slow needs a new index. | PostgreSQL: EXPLAIN ANALYZE |
| 17 | ✅ Fast queries, slow page | One query per item adds up, though each one is fast. | Every query is fast, so the database is not the problem. | Django: related objects |
| 18 | ✅ Page 5,000 | Skipped rows are read too. | It returns 20 rows, so it reads about 20. | PostgreSQL: OFFSET and row comparison |
| 19 | ✅ Rows together or columns together | Whole rows suit single records. Columns suit totals over many rows. | A slow report only needs an index or a bigger machine. | ClickHouse: one file per column |

## Caches

| # | Concept | The idea | The common mistake | In a real tool |
|---|---|---|---|---|
| 20 | ✅ Expiry is not freshness | An expiry time limits how old a copy gets. It does not make it fresh. | A copy that has not expired is up to date. | HTTP: max-age and Age |
| 21 | ✅ The old value that comes back | A slow reader can put the old value back after you delete it. | Update, delete the copy, and the next read is right. | Redis: client-side caching |
| 22 | ✅ Everything that changes the answer | The key must hold everything that changes the answer. | The same address gives the same answer. | HTTP: Vary |
| 23 | ✅ When the cache is the only copy | A cache may drop anything at any time. | The cache has always had it, so it is stored. | Redis: eviction and persistence |
| 24 | ✅ A few more misses | The database sees only the misses, so a few more can double its work. | 95% from the cache is nearly as good as 98%. |  |
