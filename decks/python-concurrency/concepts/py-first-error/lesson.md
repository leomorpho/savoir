# The first error, and the others

**An error from `gather` does not stop the other work. A `TaskGroup` does: it cancels the rest, waits until they have ended, and only then raises.**

![Two child lanes and a caller lane share a time axis. Change grouping and sibling behavior. An early error leaves a sibling bar running past the caller; a task group adds cancellation and cleanup before the caller resumes, while collecting outcomes preserves independent work.](lab:trace)

## gather: the news comes first

    await asyncio.gather(
        a(), b(), c())

When one fails, its error reaches you at once. It feels like the whole call is over. The other two are still running, still writing and sending, while your code has moved on.

With `return_exceptions=True`, `gather` instead waits for all and hands back errors in the list of results.

## TaskGroup: nothing left behind

    from asyncio import TaskGroup

    async with TaskGroup() as g:
        g.create_task(a())
        g.create_task(b())

When one task fails with an ordinary error, the group asks the others to **cancel**. They must let cancellation pass through after cleanup. The group waits until they really end; swallowing cancellation can delay that indefinitely. Then it raises the failures together in an **ExceptionGroup**, an error that holds several errors, even when there is only one.

Handle it with `except*`, which picks errors of one kind out of the group. This needs Python 3.11 or later.

## Choosing

If the parts are useless without each other, use a group. If each result stands alone, collect them all.
