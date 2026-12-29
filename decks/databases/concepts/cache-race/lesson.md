# The old value that comes back

**Deleting the cached copy after a change does not make the next read right. A slow reader can put the old value back.**

## The unlucky order

The usual recipe: readers look in the **cache** (a store of ready copies) and, on a **miss**, read the database and store what they got. Writers change the database, then delete the copy.

Now:

1. A reader misses and reads the old value.
2. A writer saves the new value and deletes the copy. There is nothing to delete.
3. The slow reader stores the old value.

Every step succeeded, and the cache now holds old data until it expires. The same happens if the reader refills from a database copy that lags behind.

It needs unlucky timing, so tests rarely show it and busy systems do. Deleting before the change is no better: a reader can refill in between.

## Defences

- Let the cache refuse a fill if a delete arrived since that reader's miss.
- Or give values **version numbers**, and never replace a newer one with an older one, even across a delete.
- Always set an expiry, so a mistake cannot last for ever.


![A reader carries a page from the source to the cache while a writer changes the source and wipes the cache. Change when the reader returns and the fill rule: a late old page lands in an unguarded cache, while a guard at the door refuses it.](lab:trace)

## In Redis

With client-side caching over separate connections, a removal notice can arrive before the reply it outdates. The documentation advises storing a placeholder before asking, and keeping the reply only if the placeholder is still there.
