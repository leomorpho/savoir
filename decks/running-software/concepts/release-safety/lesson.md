# A rollout is a controlled experiment

**Limit exposure and require evidence before expanding a release.** Deployment completion only proves that a mechanism ran.

## How it works

A rolling update replaces portions gradually and needs enough spare ready capacity to maintain service. Blue-green keeps two environments for fast traffic switching, at the cost of duplicate capacity and coordination. Neither makes incompatible data changes safe.

A canary compares a limited new population with an appropriate baseline. Define promotion, pause and rollback conditions before launch. Watch errors, latency, correctness and missing reports; silent instances must not disappear from the denominator. Include hardware and workload variation that could expose a defect.

## What to check

Changes shared by old and new versions need a compatibility interval. Add the new representation, make both versions tolerate coexistence, migrate, switch readers, and only then remove the old representation. Rollback requires compatible persistent state, not merely a copy of yesterday's executable. A reconciler that interprets an empty desired set as deletion also needs protection against accidental empty output.
