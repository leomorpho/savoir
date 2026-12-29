# Slower means fuller

**The number of requests in progress grows with how long each one takes, not only with how many arrive.** So a system can fill up while its traffic stays flat.

## Why

A request is **in progress**, or **in flight**, from the moment it starts until it is finished. Think of a shop. If the same number of people walk in each minute, but each stays twice as long, about twice as many are inside.

Requests are the same. While one waits for an answer it keeps hold of something limited: a worker, a connection, some memory. A set of such things, shared and reused, is a **pool**. If a **dependency** (a service or database you call) gets slower, each request holds its place longer, and the pool fills.

## The trap

"We ran out of connections, so traffic must have grown." Check both numbers: how many arrive each second, and how long each takes. If only the time grew, look at what got slower, not at your users.

## What helps

Make the slow part fast again, put a time limit on it, or start fewer requests. A bigger pool delays the moment it fills, but lets more requests pile onto a dependency that is already struggling.

![Requests come in from the left at a steady beat. Each takes a place in the pool until the database has answered, then leaves as a green ball. With a slow database the places stay taken, so the pool fills although no more requests arrive than before. A larger pool only fills later. With a limit at the entrance, requests above three are turned away at once. The learner sets the database speed, the pool size and the limit.](lab:trace)

## In Temporal

A **Worker** runs each activity in a **task slot**, and takes a new one only when a slot is free. Slower activities keep slots longer, so tasks can start waiting although no more arrive than before.
