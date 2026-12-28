# Leases

A **lease** is ownership with an end time: the owner must renew it or lose it. **The holder can only estimate when its lease ends, so it has to stop early.**

## Why ownership ends

A plain lock held by a dead machine stays held for ever. A lease frees itself. Whoever grants it times it on their own clock, and may give it to someone else when it runs out.

## Two clocks

The holder has a different clock. So it takes care:

- Count from when it **sent** the request. The granter started its count later than that, so this errs on the safe side. The reply's arrival is too late.
- Measure with a **monotonic clock**, which only counts time passing. The time-of-day clock can be corrected and jump.
- Stop a margin early, because two clocks can run at slightly different speeds.

## What is left

The holder can freeze right after checking the time, and wake up long after the end. No check of its own closes that gap. Where a late save would do harm, the storage has to refuse it.

A longer lease makes this rarer, but leaves work stuck longer when an owner dies.
