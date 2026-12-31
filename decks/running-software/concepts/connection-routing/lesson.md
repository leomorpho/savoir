# Balance the work, not the connection count

**A balancer helps only when what it spreads follows the work that uses capacity.** One connection can carry many requests, and one request can cost far more than another.

## How it works

Two clients hold open connections to A and B. A third backend has just been added, and two requests are three times the work of the others. Watch where the work piles up.

![Change Balance between connections, taking turns and the least loaded. Six requests of unequal size queue at three backends.](lab:share)

A **transport-level** balancer picks a backend per connection, so long-lived connections stay put. An **application-level** balancer can pick per request. Taking turns (**round robin**) spreads counts, not cost. Active work, queue length and response time are better signs, used with care so choices do not swing back and forth.

## What to check

- A health check should test the instance itself. If every instance fails because one shared database stalls, the whole pool disappears.
- Spreading across zones can use spare capacity, but adds traffic cost.
- Picking two backends at random and taking the less loaded one balances well without a perfect view.
