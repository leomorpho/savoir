# Keep evidence for questions not yet known

**Retain enough contextual evidence to connect symptoms to causes.** Aggregates summarize known questions; structured events preserve dimensions needed for questions discovered later.

## How it works

A wide event can attach request identity, operation, deployment, dependency outcomes and timing to one observation. That lets an investigator compare failed and healthy paths without guessing beforehand every useful grouping. Be deliberate about sensitive fields, volume and retention.

Metrics are economical for repeated numerical questions, but aggregation discards detail. A monotonically increasing event counter is usually read through changes or rates, accounting for resets. A per-customer label may create a separate series for each customer and sharply raise storage and query cost.

## What to check

Use correlation to join evidence across components while checking clocks, sampling and missing data. Logs from only successful completions can erase the failed work. Instrumentation changes the observed system too, so choose bounded collection and preserve the evidence that distinguishes competing explanations.

A trace connects the timed segments of one request across services. Keeping traces after their outcome is known can retain failures deliberately, but needs bounded buffering and a policy for incomplete traces.
