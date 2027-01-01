# Reachability needs a complete path

**Reachability requires routing, addressing and permission in both directions.** An address names a destination. It does not create a path or grant access.

## How it works

The server has a public address and lets requests in on port 443. No outbound rule is written. Watch whether the reply gets past the filter.

![The request and the reply each carry the port they are going to. Change Filter and watch whether it remembers the ports or checks an outbound rule.](lab:memory)

A **stateful** filter remembers an allowed connection and admits its replies. A **stateless** filter checks each direction alone, including the caller's temporary return port.

Permission is only half. The reply also needs a route back: without one, it may leave and still never reach the caller.

## What to check

- The route there and the route back. The most specific destination wins when routes overlap.
- Outbound translation lets private callers open connections and get replies. It does not accept new inbound ones.
- Translation has limited source ports. Many connections to one destination can use them up while bandwidth is low. Reuse connections or add translation capacity.
- A service endpoint can keep provider-service traffic off a shared translation path.
