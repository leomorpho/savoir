# Cache stampedes

When a popular cached copy expires, every request misses at the same moment and runs the same query. **Let one request rebuild the copy** while the others wait or get the old one.

## How it works

A **cache** keeps a ready-made copy, so the database does less work. When a popular copy expires, every request that arrives before the refill misses. Each one runs the same query. That is a **cache stampede**.

It can feed itself. The burst slows the database, so the refill takes longer, so more requests miss.

The usual defences:

- **Request coalescing**: one request rebuilds the copy while the others wait for its result.
- **Serving the old copy**: everyone gets the expired copy while one request refreshes it. This works when slightly old data is acceptable.
- **Early refresh**: a request renews the copy shortly before it expires.

## Which entries need it

The burst is roughly the request rate times the time a rebuild takes. An entry is at risk when it is popular, can expire and is slow to rebuild. A popular entry that never expires is safe, and so is a quiet one that does.
