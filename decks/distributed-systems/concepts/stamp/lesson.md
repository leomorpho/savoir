# Cache stampedes

When a popular cached copy expires, every request misses at the same moment and runs the same query. **Let one request rebuild the copy** while the others wait or get the old one.

## How it works

A **cache** keeps a ready-made copy, so the database does less work. Eight visitors are about to ask for a page whose copy expires. Let it expire, then add a defence.

![Interactive model: a cached page, a database and visitors. With no defence, every visitor queries the database. You choose the defence, the page and the traffic.](lab:rush)

That is a **cache stampede**. It can feed itself: the burst slows the database, the refill takes longer, and more requests miss.

The usual defences:

- **Request coalescing**: one request rebuilds the copy while the others wait for its result.
- **Serving the old copy**: everyone gets the expired copy while one request refreshes it.
- **Early refresh**: a request renews the copy shortly before it expires.

## Old is not always fine

This page shows a price that must be current. Try the old copy on it.

![Interactive model: a price page whose old copy is served while it is rebuilt. The database is fine, but visitors see an old price.](lab:price)

## Which entries need it

The burst is roughly the request rate times the time a rebuild takes. An entry is at risk when it is popular, can expire and is slow to rebuild. A popular entry that never expires is safe, and so is a quiet one that does.
