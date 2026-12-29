# Wrapping changes who gets to run

**An outer wrapper can prevent inner code from running or run it several times.** Review wrapper order as part of the operation’s correctness.

## Short circuits and repeats

A cache can return without calling its inner function. If authorization is inside that cache, a hit bypasses the check. Put required access checks on every path that can return protected data, and partition cached data by the inputs that affect permissions.

A retry wrapper may call everything inside it again. If logging, charging or quota consumption is inside, it can repeat too. A transaction wrapper determines which operations commit together; a timeout wrapper may stop waiting while inner work continues.

## Trace the paths

Read the composition from the outside inward. For each wrapper ask: can it return early, retry, change arguments or catch errors? Then trace success, a cache hit and a failure. Check where authorization, idempotency and cleanup happen on each path.

A sensible order depends on the promises needed. No single universal ordering replaces tracing the actual effects.
