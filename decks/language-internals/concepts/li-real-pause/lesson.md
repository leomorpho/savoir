# Await can keep running

**An await gives other tasks a turn only when it really suspends. A long chain of immediate results can hold the event loop just like a synchronous loop.**

## A possible pause

An async function may return a cached value without waiting. Awaiting it continues in the same task step. A timer becoming due does not interrupt that step. Cancellation also needs a chance to be delivered.

For a long loop of small operations, insert an occasional deliberate yield. For substantial computation, move the work off the loop; yielding does not make computation parallel.

## In Python

`await asyncio.sleep(0)` always suspends. An await of an already completed future need not.

Task creation has a separate timing choice. With the default task factory, `create_task` schedules the coroutine for later. An eager task factory begins it during construction, until it suspends or finishes. This can change side-effect order; it does not create another thread.
