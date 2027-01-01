# A quiet loop can still serve slowly

**Separate time waiting for the event loop from time waiting for a resource. A responsive loop can still host very slow requests.**

## Two clocks

Loop lag is how late a scheduled callback actually runs. A long synchronous call on the loop delays many unrelated tasks and the probe itself. A connection-pool queue or slow remote server may delay requests while the probe remains timely.

Watch a timer come due while a request waits for its reply.

![Move the delay between a blocking call, a queue for a connection and a remote server. Three timelines show when a timer is due, what the loop thread runs and where the request is.](lab:run)

Only the blocking call covers the loop thread and leaves a gap in the timer samples.

When lag rises, inspect what occupies the loop thread. A thread stack or sampling profile can reveal a synchronous client call or computation. Debug logging can identify callbacks that eventually return after running too long.

When lag stays low, inspect queue wait, connection acquisition and remote call time. More loop scheduling cannot create downstream capacity.

## Watch the watcher

A probe running on the loop cannot report while that loop is stuck forever. A watchdog thread or external health check can still notice the silence. A health endpoint on the same stalled loop cannot prove that loop is alive during the stall.

## In Python

Asyncio debug mode can report slow callbacks. Use it alongside loop-lag measurements and stack sampling; no single signal distinguishes every cause.
