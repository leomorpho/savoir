# Reachability needs a complete path

**Reachability requires routing, addressing and permission in both directions.** An address labels a destination; it does not create a path. A firewall permission does not create one either.

## How it works

Check the route from caller to service and the return route. An internet-facing service needs an appropriate public path and address plus rules allowing the traffic. Outbound translation lets private callers open connections and receive their replies; it is not a general listener for new inbound connections.

A stateful filter remembers an allowed connection and can admit its replies. A stateless filter evaluates each direction separately, including the client's temporary return port. A rule allowing requests may therefore leave all replies blocked.

## What to check

Translation also has capacity limits. Many connections to one destination can exhaust source-port mappings even while bandwidth is low. Reuse connections, distribute translation capacity or use a private service path where suitable. Observe connection errors rather than assuming every network limit is measured in bytes.

When routes overlap, the most specific destination prefix takes precedence. A service endpoint can keep provider-service traffic off a shared translation path; inspect which side may initiate connections.
