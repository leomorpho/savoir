# The load test that waits

**A load test should send requests on a schedule and time each one from when it was due, because real users do not wait for each other.**

## How waiting hides stalls

A **load test** sends made-up traffic to see how a system copes. A simple test client sends a request, waits for the answer, then sends the next.

Suppose the system freezes for a while. The client is stuck waiting, so it sends nothing. It records **one** slow request. Real users would have kept arriving, and many would have hit the freeze.

So the test backs off exactly when the system is in trouble. Its **percentiles** (such as "99 in 100 finished within this time") can look too good, because the bad period has too few samples.

Many clients that each wait have the same fault: once all are stuck, sending stops.

## An honest test

- Start requests at a set **rate**, whether or not earlier ones have been answered.
- Measure each from its **planned** start. If the tool sends late, the delay still counts, since a user would have been waiting.
- Check that the test machine kept up. If it could not send on schedule, the results describe less load than you meant.

A test with waiting clients is fine when your real callers truly wait their turn.

![Eight requests are planned across a server freeze. Choose reply-driven or scheduled arrivals, a capable or overloaded generator, and timing from due time or send time. Requests that never start are marked missing. Bars show recorded waits, exposing how missing arrivals and omitted delay before late sends make the freeze look less severe.](lab:trace)

## In k6

The `constant-arrival-rate` executor starts iterations at a set rate however slowly the system answers. It needs enough virtual users (`preAllocatedVUs`, `maxVUs`); iterations it cannot start are counted in `dropped_iterations`.
