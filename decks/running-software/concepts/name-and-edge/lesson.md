# Caches delay routing changes

**A routing change takes effect only where kept answers and open connections let it.** Updating a name does not switch every client.

## How it works

A name points to a server, and each answer has a **lifetime**: how long a client may keep it. One client has that answer, another has a connection open. Watch whether they move.

![Change Lifetime between 1 day and 1 minute. A name moves to a new server while one client keeps the old answer and one stays connected.](lab:move)

A shorter lifetime helps only those who ask again, and adds lookups. Applications may also keep answers longer than allowed.

## What to check

- Weighted name answers give only a rough split between versions. **Anycast** announces one address from several places, so traffic can move without waiting for name caches.
- An edge cache reuses a copy by its **cache key**. A per-user value in the key splits reuse.
- A shared cache behind the edge can merge misses before they reach the origin.
- Ending encryption further inward keeps it longer, but loses edge caching and inspection.
- Give changed files new names. A purge can spread slowly.
