# The thread that will not stop

**A timeout around work in a thread ends your waiting, not the work. To stop a blocking call, give the call its own time limit.**

![The caller times out at a marker while the worker and pool-slot bars may continue. Change the kind of work and its stop mechanism. An internal deadline or checked flag shortens the worker bar and frees the slot; a queued job can be removed before it starts.](lab:trace)

## What the timeout does

A **thread** is a second line of execution. Async code uses one to run a blocking call, one that waits without pausing for others.

    from asyncio import (
        timeout, to_thread)

    async with timeout(5):
        await to_thread(pay)

After 5 seconds you get `TimeoutError`, and it looks as if `pay` was stopped. Python has no safe way to stop a thread from outside, so it runs on:

- it holds its place in the **pool**, the limited set of threads
- its effect, such as a payment, can still happen
- enough stuck calls fill the pool, and new work queues

Work still waiting in the queue can be cancelled. Running work cannot.

## What to do

Set the limit where the waiting happens: the network client, the database driver, the subprocess call. Then the blocking call itself gives up and frees the thread.

For a long loop of your own, have it check a stop flag, such as a `threading.Event`, between steps.

Even then, a request already sent may have been carried out. Check before repeating it.
