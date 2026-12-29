# Leases

A **lease** is ownership with an end time: the owner must renew it or lose it. **The holder can only estimate when its lease ends, so it has to stop early.**

## Why ownership ends

A plain lock held by a dead machine stays held for ever. A lease frees itself. Whoever grants it times it on their own clock, and may give it to someone else when it runs out.

## Stop early

A save takes 2 seconds, and worker A starts them until the very end. The last one lands in B's turn. Tap A's flag to make it stop earlier, then slow its clock and try again.

![Interactive model: worker A saves during a 10 second lease, then B takes over. You set how early A stops, whether its clock runs slow, whether it freezes and whether storage refuses old leases.](lab:late)

The holder has a different clock. So it counts from when it **sent** the request, on a **monotonic clock**, which only counts time passing and never jumps. It stops a margin early, because saves take time and clocks run at slightly different speeds.

## What is left

Here A freezes right after checking the time. Try every margin, then let the storage refuse old leases.

![Interactive model: the same two workers, where A freezes after its last check and saves long after the lease ended. You change the margin, the clock and what the storage accepts.](lab:freeze)

No check of its own closes that gap. Where a late save would do harm, the storage has to refuse it.

A longer lease makes this rarer, but leaves work stuck longer when an owner dies.
