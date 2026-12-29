# Resource figures need semantics

**Interpret each operating-system measure by what it counts and what it can reclaim.** A large value is evidence, not a diagnosis.

## How it works

Load can include tasks waiting uninterruptibly for I/O as well as runnable tasks. A high load is therefore not proof of CPU shortage. Relative CPU shares distribute contention; a low-share group may use otherwise idle CPU. Hard quotas behave differently.

Memory totals may include reclaimable file cache. Working-set estimates discount some reclaimable pages but are estimates, not guarantees of future demand. A soft memory boundary can trigger reclaim and throttling before a hard limit causes termination. Allocation success also need not guarantee physical memory will exist when pages are later touched.

## What to check

Memory pressure measures time work stalls for reclaim, exposing pain that a free-memory snapshot can hide. Hardware matters too: threads writing different variables can contend when the variables share a cache line. Moving work across processor sockets can turn nearby memory into slower remote memory. Validate these causes with targeted evidence.

Hard CPU limits can throttle work; hard memory limits can terminate it. Exempting one process from memory termination transfers risk to other processes rather than creating memory.
