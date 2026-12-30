# Cache stampedes

When a popular cached copy expires, every request misses at the same moment and runs the same query. **Let one request rebuild the copy** while the others wait or get the old one.

## How it works

A **cache** keeps a ready-made copy, so the database does less work. Eight visitors come as a news page expires. Old news is fine. How many queries does each rule send?

![Change On expiry to see how many queries eight visitors start when a news page expires.](lab:rush)

That is a **cache stampede**. It can feed itself: the burst slows the database, the refill takes longer, and more requests miss.

The usual defences:

- **Request coalescing**: one request rebuilds the copy while the others wait for its result.
- **Serving the old copy**: everyone gets the expired copy while one request refreshes it.
- **Early refresh**: a request renews the copy shortly before it expires.

## Old is not always fine

Eight visitors get the old copy while one request rebuilds it. When is that safe?

![Change Page between News and Price. All eight visitors get the old copy during the rebuild. News can be old, but prices must be current.](lab:price)

## Which entries need it

The burst is roughly the request rate times the time a rebuild takes. An entry is at risk when it is popular, can expire and is slow to rebuild. A popular entry that never expires is safe, and so is a quiet one that does.
