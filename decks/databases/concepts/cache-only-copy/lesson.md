# When the cache is the only copy

**A cache may lose anything at any moment. Never confirm a write that only the cache holds, and keep everything in it rebuildable from somewhere else.**

## What a cache promises

A **cache** keeps data close at hand to answer fast. Its promise is "I might have it". It may throw entries away when memory fills, forget them on restart, or vanish with its machine.

That it has not happened yet proves nothing. Memory may not have filled, and the machine may not have failed.

## How data ends up there alone

It usually creeps in: a counter, a shopping cart or a sign-in record is put in the cache because it is quick, and no one writes it anywhere else. Or writes go to the cache first and to the database later. A failure in between loses work that the user was told was saved.

## Two tests

- Imagine the cache is emptied now. Is anything gone for good? Then that data needs a durable home.
- Can the system survive while it is empty? Every read now falls on the source, which may not cope.

A cache set up to keep data safely is being used as a database. Treat it as one, with its settings and backups.


![A customer's cart goes into a cache, perhaps also to disk, with a flag for the saved confirmation. Change what confirmation waits for and when the cache is wiped: only a cart with a disk copy comes back.](lab:trace)

## In Redis

With a memory limit and a policy such as `allkeys-lru`, Redis removes keys to make room. Persistence can be turned off entirely. Even with its append-only file synced every second, about a second of writes can be lost.
