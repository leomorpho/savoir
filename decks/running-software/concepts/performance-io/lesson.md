# Completion is not durability

**A write that says OK is not yet safely stored.** Accepting data, finishing the input or output and making it durable are three separate promises.

## Where the data is

A plain write is **buffered**: it returns once the data is copied into memory. A **direct** write skips that page cache. **Sync** asks for the data to reach stable storage.

This drive has a cache that needs power, and the power is about to fail. Watch where the data sits when the program hears OK.

![A sheet goes from a program towards the disk and then the power is cut. Change between a plain write, a direct write and a write with sync.](lab:cut)

Only the synced data survives. Skipping the page cache does not by itself reach stable storage. What sync promises also depends on the file system and the drive being honest.

## When it gets slow or fails

Unwritten data piles up in memory. Past a limit, writers are made to wait, so a program can stall suddenly. If a sync fails, retrying on the same file does not prove the lost data gets written. Follow the storage system's documented recovery.

A drive serves many operations at once, so 100% busy time alone does not prove it is full. Look at latency, queues and completed work. Readiness notices for sockets do not make ordinary file access nonblocking.
