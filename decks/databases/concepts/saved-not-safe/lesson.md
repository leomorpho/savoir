# Written is not yet safe

**A successful write call does not mean the data would survive a power cut.** It is safe only after it has been flushed all the way to lasting storage.

## The layers

A write passes through several stops: your program's memory, the operating system's memory, a small memory on the drive, and finally the lasting storage.

Each write call usually just hands the data to the next stop and returns. A **flush** request says "do not return until this is really stored". It is much slower.

- Your program crashes: data already handed to the operating system survives.
- Power fails: data not yet flushed may vanish, although every call reported success.

A drive that claims to have flushed when it has not breaks the whole chain.

## A choice databases offer

A commit normally waits for the flush of the log, the file where changes are recorded first. Many databases let you confirm earlier.

- **Faster**, especially with many small commits.
- A crash can **lose the last moments** of confirmed changes.
- Done properly, the data stays **consistent**: recent transactions are missing as a whole, not half applied.

Turning flushing off altogether is different. Writes may then reach disk in a harmful order and leave the database **corrupted**.

![A record moves across program memory, operating-system cache, drive cache and lasting disk. The boundary marks what survives a power cut. Choose when confirmation happens, then compare a program crash with power loss.](lab:main)

## In PostgreSQL

`synchronous_commit = off` confirms before the log is flushed: recent commits can be lost, without inconsistency. `fsync = off` stops forcing writes to disk at all, and can cause unrecoverable corruption after a power failure or system crash.
