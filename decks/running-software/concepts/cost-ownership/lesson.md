# Cost needs a feedback loop

**Give each cost an owner, a useful unit and a timely feedback loop.** Reporting tells a team what happened; enforcement and operating decisions change what happens next.

## How it works

Require ownership metadata at resource creation where practical. Reporting missing tags afterwards identifies waste but does not prevent it. Allocate shared network, cluster and support charges through a documented rule rather than hiding them or pretending they are directly tagged.

Compare cost per useful outcome over time. Engineering teams control architecture, retention and resource lifetimes, so they need the consequences of those choices. Finance supplies constraints and accounting; a central team can help find patterns without owning every decision.

## What to check

Measure, choose improvements, implement them and measure again. A commitment made before visibility skips the evidence needed to size it. Monthly budget thresholds can react too late to a runaway hourly job; use timely anomaly signals, quotas and bounded jobs. Logs can grow with ingestion volume, while high-cardinality metric labels create many time series. Collect diagnostic value deliberately.

Showback gives teams visibility; chargeback also assigns the expense against their budgets.
