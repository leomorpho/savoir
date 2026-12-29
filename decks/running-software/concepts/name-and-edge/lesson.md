# Caches delay routing changes

**A routing change takes effect only where cached state and existing connections let it.** A name update is intent, not proof that every client has switched.

## How it works

A shorter name-record lifetime permits earlier refresh but creates more lookup traffic and more dependence on the resolver. Applications may cache beyond that lifetime or retain connections after resolution. Even a service using fixed destination addresses may need name resolution for identity, secrets or other dependencies.

Weighted name answers can approximate a canary split, but caching and unequal client volumes prevent an exact per-request percentage. Anycast instead advertises one address from multiple locations; network route changes can redirect traffic without waiting for name caches.

## What to check

Edge caching depends on the cache key. Adding a per-user value fragments reusable objects. A shared upstream cache can collapse simultaneous edge misses before they reach the origin. Moving encrypted-connection termination inward preserves encryption farther along the path, but can remove edge caching and application inspection capabilities.

Versioned asset names prevent old and new content from sharing one cache identity; a purge request may propagate slowly.
