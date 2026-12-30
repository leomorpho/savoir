# Threads for waiting, processes for computing

**In standard Python, more threads help work that waits, not work that computes in Python. For heavy computing use processes, and count the cost of moving the data.**

## One lock

It seems that eight threads on eight cores should do eight times the work. But the standard build has a **global interpreter lock** (GIL): only one thread runs Python code at a time.

## Waiting for replies

A thread releases the lock while it waits for a network or a disk, so waits can overlap. Some libraries release the lock while they compute, so threads can help there too.

![Both jobs wait for network replies. Change Run with to see how they can overlap in one process.](lab:waiting)

## Processes

A **process** is a separate Python with its own lock, so several can compute at once.

![Both jobs are heavy Python loops and their inputs are small. Change Run with and see when both jobs compute at once.](lab:trace)

    pool = ProcessPoolExecutor()
    with pool:
        out = pool.map(f, parts)

The price: inputs and results are copied between processes, and processes are slow to start. For small jobs or big data, the copying can cost more than it saves.

## Measure

There is also an optional **free-threaded** build without this lock (officially supported since 3.14), but it is not what you get by default.
