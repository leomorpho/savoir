# Every worker needs an exit

**A goroutine outlives its caller unless its own code finishes. Every blocking operation needs an exit when the other side leaves.**

## The orphaned sender

A caller starts a worker, waits for a result or a timeout, then returns on timeout. If the worker later sends on an unbuffered channel, it can wait forever: the receiver has gone.

For exactly one result, a channel with capacity one lets the worker send and exit even if nobody receives. It does not stop expensive work and is not enough for an unbounded stream. Cancellation-aware sends and cooperative work cancellation address those separate problems.

A caller times out while its worker is still computing a result.

![Choose an unbuffered channel, a buffer of one, or a worker that also watches for cancellation. Both goroutine stacks are drawn. Watch whether the worker stack ever empties.](lab:run)

A goroutine is gone only when its own stack is empty.

## Shutdown must wait

Cancellation signals intent. Joining confirms the workers have actually ended and released resources. A process exits when main returns, regardless of whether background work is still cleaning up.

## In Go

Use context cancellation in operations that support it, and select on cancellation around blocking channel operations when appropriate. Cancel owned work and wait for its completion.

For an HTTP server, closing the listener makes the serve call return before graceful shutdown necessarily finishes. Keep main alive until the shutdown operation has completed. A stopped accept loop is not proof that active handlers are done.
