# Resource figures need semantics

**Know what a figure counts and what the system can take back.** A large number is a clue, not a diagnosis.

## Load is not CPU use

**Load** counts tasks that run or wait for a core. On many servers it also counts tasks in an uninterruptible wait, usually for a disk. Watch the load figure and the cores.

![Six tasks on a two core machine. Change whether they wait for the CPU, the network or the disk, and watch the load figure.](lab:load)

The same load can mean a busy CPU or a slow disk. CPU **shares** divide contended time, so a small share may use idle cores, while a hard **quota** throttles even then.

## Memory

Totals may include file cache that can be reclaimed. A **working set** estimate subtracts some of it, but does not promise future needs. A soft limit makes the system reclaim and slow the task. A hard limit kills. An allocation can succeed although physical pages run short when first used. Protecting one process from being killed moves the risk to others.

**Memory pressure** measures time that work is stalled for memory, which a free memory figure can hide.

## Hardware

Threads writing different variables slow each other if both sit on one **cache line**. A thread moved to another processor socket may find its memory farther away. Measure before you decide.
