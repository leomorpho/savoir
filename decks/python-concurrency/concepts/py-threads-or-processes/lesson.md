# Threads for waiting, processes for computing

**In standard Python, more threads help work that waits, not work that computes in Python. For heavy computing use processes, and count the cost of moving the data.**

![Two worker lanes show sequential or overlapping execution, while a transfer lane delays process work until inputs arrive. Change workload and execution. Python threads take turns, I/O waits overlap, and huge input transfers can dominate a tiny operation.](lab:trace)

## One lock

It seems that eight threads on eight cores should do eight times the work. But the standard build has a **global interpreter lock** (GIL): only one thread runs Python code at a time.

A thread releases the lock while it waits for a network or a disk, so many waits overlap. Some libraries written in C, for jobs like compression, release it while they compute, and then threads do help.

## Processes

A **process** is a separate Python with its own lock, so several compute at once.

    pool = ProcessPoolExecutor()
    with pool:
        out = pool.map(f, parts)

The price: inputs and results are copied between processes, and processes are slow to start. For small jobs or big data, the copying can cost more than it saves.

## Measure

There is also an optional **free-threaded** build without this lock (officially supported since 3.14), but it is not what you get by default.
