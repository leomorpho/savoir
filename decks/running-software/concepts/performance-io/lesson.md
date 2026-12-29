# Completion is not durability

**Separate accepting a write, completing an I/O and making data durable.** Each boundary promises something different.

## How it works

Buffered writes can return after copying data into memory. When dirty pages accumulate beyond the system's limits, writers may block while storage catches up. Sudden application stalls can therefore originate in delayed writeback rather than a new code path.

Direct I/O can bypass a page cache but does not itself guarantee stable storage. Durability requires the appropriate synchronization and storage contract. A failed synchronization is serious: retrying on the same file does not generally prove that previously failed dirty data will be written correctly. Preserve evidence and follow the storage system's documented recovery behavior.

## What to check

A modern storage device can handle multiple operations at once. A busy-time percentage at its maximum is not by itself proof of saturation; inspect latency, queueing and completed work. Readiness-based socket mechanisms also do not magically make ordinary disk-file access nonblocking. Choose a suitable asynchronous I/O mechanism or isolate blocking work.
