# Blocking the event loop

An **event loop** runs many tasks on one thread, one at a time. **It switches only when the running task pauses to wait. A step that never pauses stops every other task.**

## Taking turns by agreement

A task gives up its turn at an **await**, a point where it says "I am waiting, run someone else". Nothing takes the turn away from it.

So these stop everything:

- an ordinary, non-async call that waits, such as for a database or a file
- a long computation
- a plain "sleep"

Writing `async` in front of a function changes none of this.

While the loop is stuck, timers, timeouts and "still alive" messages that run on it are stuck too. Unrelated requests slow down together, which points to the loop more than to any one of them.

## Fixes

- For waiting: use an async library, or hand the call to another **thread**, a second line of execution.
- For heavy computing: use another **process**, a separate program with its own processor time. In standard Python, threads mostly cannot compute at the same time.

![A runner circling the event loop, a job and a timer. Change the work, where it runs and its declaration, then run.](lab:trace)

## In Temporal

In the Python SDK, blocking code inside an `async def` **activity** (a step doing outside work) freezes the worker's event loop. The documentation says to write activities as ordinary functions unless you are sure they never block.
