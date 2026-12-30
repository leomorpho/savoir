# Leases

A **lease** is ownership with an end time: the owner must renew it or lose it. **The holder can only estimate when its lease ends, so it has to stop early.**

## Why ownership ends

A plain lock held by a dead machine stays held for ever. A lease frees itself. Whoever grants it times it on their own clock, and may give it to someone else when it runs out.

## Stop early

A save takes 2 seconds. A's clock is right, A keeps running, and storage allows late saves. How much margin keeps the last save in A's turn? A slow clock needs a larger margin.

![A checks its clock before each save. B takes over at 10 seconds. Change how early A stops starting saves.](lab:late)

The holder has a different clock. So it counts from when it **sent** the request, on a **monotonic clock**, which only counts time passing and never jumps. It stops a margin early, because saves take time and clocks run at slightly different speeds.

## What is left

A stops 2 seconds early and freezes after its last check. A larger margin still leaves this save late. What happens if storage refuses saves from old leases?

![A's clock is right, but A freezes after its last check. Its save arrives in B's turn. Change whether storage accepts it.](lab:freeze)

No check of its own closes that gap. Where a late save would do harm, the storage has to refuse it.

A longer lease makes this rarer, but leaves work stuck longer when an owner dies.
