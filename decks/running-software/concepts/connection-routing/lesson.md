# Balance the work, not the connection count

**A balancing unit is useful only when it tracks the work that consumes capacity.** One connection can carry many requests, and one request can cost far more than another.

## How it works

A transport-level balancer chooses a destination for a connection. Long-lived multiplexed connections may remain on old backends after new ones arrive. Adding servers then changes little until connections move. An application-level balancer can distribute individual requests when it understands that protocol.

Round robin spreads request counts, not execution cost. Active work, queueing and observed response time can be better signals, with care to avoid unstable feedback. Static addresses and transport transparency may instead favor a transport-level design.

## What to check

Health checks should distinguish an instance's ability to serve from a shared dependency's health. If every instance declares itself dead when one shared database stalls, the whole pool can disappear. Cross-zone routing can use spare capacity and survive imbalance, but introduces cross-zone traffic costs and dependencies.

Application-aware routing can choose by host or path. Sampling two candidate backends and choosing the less loaded one can reduce imbalance without requiring a perfect global load view.
