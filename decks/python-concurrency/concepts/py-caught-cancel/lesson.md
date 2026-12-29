# Catching the stop signal

**Cancelling a task raises an exception inside it at an await. Clean up, then let it continue on its way. If your code swallows it, the task carries on.**

![A worker lane meets a cancellation marker while a lock lane remains held. Change exception handling and cleanup placement. The caller lane shows whether cancellation propagates; the lock lane independently shows release or leakage, so cleanup alone cannot masquerade as stopping.](lab:trace)

## A request that arrives as an error

`task.cancel()` stops nothing by itself. It makes `asyncio.CancelledError` appear at the point where the task is waiting. Code can catch it like any other exception, and then ignore it.

That breaks whatever relied on it: a timeout can fail to report, and a shutdown can hang or keep working.

## The right shape

    conn = await connect()
    try:
        await copy(conn)
    finally:
        await conn.close()

`finally` cleans up and the cancellation continues. If you catch `CancelledError` yourself, end with `raise`.

## Which catches it

- `except Exception` does **not** catch it (since 3.8), so ordinary error handling is safe.
- A bare `except:` and `except BaseException` **do**. "Catch everything, to be safe" is the unsafe choice.

## In Temporal

In the Python SDK, an `async def` activity (a step doing outside work) gets `asyncio.CancelledError`, and a non-local one only if it heartbeats, sending "still here". By default a plain `def` activity in a thread gets Temporal's own `CancelledError`, which `except Exception` does catch.
