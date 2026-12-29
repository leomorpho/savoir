# Redundancy needs independence

**Redundancy protects only against failures that do not remove all alternatives.** Count shared dependencies before counting replicas.

## How it works

Every required component adds another way for a request path to fail. Parallel replicas can help when one succeeds while another fails, but a shared zone, identity service, deployment or database can defeat both. Independent-probability calculations become optimistic when failures correlate.

Spread all essential tiers and supporting paths across the intended failure domains. Two zones do not cover a region-wide failure. Surviving placement also needs spare capacity: an overloaded survivor may fail immediately after failover.

## What to check

Cells partition customers into independently operated slices. Smaller cells limit the fraction affected by a cell-local fault, provided control and data dependencies are also isolated. Assigning customers different small worker subsets can reduce shared exposure to a disruptive customer. It does not prevent a universal bad release or a common control-plane outage. More replicas cannot reduce the floor imposed by a common cause.
