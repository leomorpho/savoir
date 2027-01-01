# Cancellation has a boundary

**Cancellation is a request with a scope. Protecting inner work does not protect its caller, and entering cleanup does not make that cleanup impossible to interrupt.**

## One budget

Give an operation one deadline that includes acquisition, useful work and cleanup policy. A fresh full timeout at each stage can let the total operation outlast its intended budget.

A scope that owns child tasks must stop and join them before it ends. Asking them to cancel is only the beginning. If multiple children fail, preserve the separate failures rather than assuming there is only one.

An inner task is writing a receipt. Watch how a cancellation reaches it.

![Cancel the caller with or without a shield, or cancel the writer directly behind the shield. Follow the red signal and see whether the receipt reaches storage.](lab:run)

A shield stops one route into the inner task. Its owner still has to track the result.

## Cleanup still runs code

A cleanup block may itself wait. A second cancellation request can interrupt that wait. Keep cleanup bounded and design explicitly for interrupted cleanup. Close an abandoned async iterator explicitly when deterministic release matters.

## In Python

`asyncio.timeout` places a budget around a block, converting its deadline cancellation to `TimeoutError` outside the block; `wait_for` wraps one awaitable. `shield(inner)` prevents the awaiter's cancellation from being forwarded to `inner`; the awaiter still receives `CancelledError`. Keep a reference to surviving work and arrange to observe its result.

A `TaskGroup` cancels and joins children on failure or external cancellation. A child failure also interrupts a waiting block body. The group finishes joining before raising the failures. `except*` handles matching parts of an exception group; unmatched failures continue outward.
