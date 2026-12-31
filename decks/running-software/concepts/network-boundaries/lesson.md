# Connections create dependencies

**Choose the smallest connection that serves the need.** Joining networks gives broad routing. Exposing one service gives access to that service only.

## How it works

A is peered with B, and B with C. **Peering** links two networks directly. Watch whether A's courier gets to C, then try the other connections.

![Change Connection between two peerings, a third direct peering, a hub, and an endpoint. A courier from A tries to reach C's API and database.](lab:three)

Peering is commonly **non-transitive**: B does not carry A's traffic on to C. A **hub** does forward, but everything depends on it, and it adds processing charges and a central set of rules. An **endpoint** offers one service without joining the networks.

## What to check

- Sharing one network also shares its addresses, limits and owners.
- Separate accounts bound credentials, quotas and bills, but may still share network dependencies. An account boundary alone does not isolate what runs.
- A dedicated circuit is steadier than an internet tunnel. Private transport does not encrypt. Plan encryption, a second path, and what happens when the link fails.
- An organization permission guardrail only limits what an account may be given. It grants nothing.
