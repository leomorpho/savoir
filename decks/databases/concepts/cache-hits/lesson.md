# A few more misses

**The database only sees the misses. So a small drop in the share of answers found in the cache can multiply its work.**

## Count the misses

A **hit** is a read the **cache** (a store of ready answers) can answer. A **miss** goes on to the database.

Going from 98 hits in 100 to 96 sounds like nothing. But the misses go from 2 to 4: the database now does twice the reading. Watch the share of misses, not of hits.

The same holds in reverse: a few more hits can take a large load off.

## Things that do not exist

A lookup for a missing user or page finds nothing, so usually nothing is stored. The next lookup misses again, every time. Broken links or someone guessing names can send a flood straight through.

Remember "not found" too, but only briefly, and remove that note when the thing is created.

## What the average hides

Hits are fast and common, so the average response time stays pleasant. Misses are the slow ones. They can get much slower, or double in number, while the average barely moves. Measure misses on their own: how many, and how long they take.


![Ten real requests and four for one missing name pass a row of cache slots; each miss adds a database read. Change the real hit count and how a missing name is stored, then see whether a newly created page gets through.](lab:trace)
