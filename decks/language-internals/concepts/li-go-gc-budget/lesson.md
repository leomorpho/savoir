# A memory limit is a tradeoff

**A collector can reclaim unreachable memory, not live data. A soft memory limit trades collection effort against growth; it cannot force a live working set to fit.**

## What controls the cost

The live heap is data still reachable after collection. More allocation between collections means more headroom and fewer collections. Less headroom means collecting more frequently, spending CPU to keep memory lower.

If the live set itself approaches the budget, repeated collections recover little. A runtime must eventually allow growth or starve useful work. Reduce retention, reduce load or increase the budget.

Concurrent marking also needs help from running code. A write barrier records relevant pointer changes so mutation cannot hide reachable objects while the collector is scanning.

A heap fills until it reaches its soft limit, then the collector frees what nothing references.

![Choose how much data stays live. The heap is drawn cell by cell under its soft limit, with one mark per collection. Watch how often it has to collect for the same amount of new data.](lab:run)

Collection frees only the unreferenced cells. The marks compare few collections with many. A real program would show different counts.

## In Go

`GOGC` controls growth headroom using the live heap and scannable roots. `GOMEMLIMIT` is a soft limit on runtime-managed memory, not a hard process RSS ceiling. The collector limits how much CPU it consumes, so memory may exceed that target rather than collecting endlessly.

Escape analysis decides whether values can safely stay on a function's stack. Returning a pointer is safe; the compiler can place the referred-to storage on the heap. Taking an address alone does not determine the final allocation.
