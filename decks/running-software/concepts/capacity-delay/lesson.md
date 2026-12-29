# Scale ahead of the limiting queue

**Scale from the resource that limits completed work, allowing for the full delay before capacity becomes useful.** A scaling decision is only the start of a chain.

## How it works

Measurement, decision windows, provisioning, initialization and readiness all take time. Their delays accumulate. A sudden burst may finish overwhelming the service before new instances become ready, so retain headroom or reject excess work deliberately.

For queued work, backlog age and completion rate reveal whether workers are keeping up. Queue length alone can mislead when job costs change. For a service waiting on external calls, CPU can stay low while concurrency and connection pools are exhausted.

## What to check

Requested CPU and memory affect scheduling even when unused. Excessive requests can strand capacity and prevent placement. Conversely, adding stateless instances can multiply connections to a shared database until that database fails. Validate downstream limits and network capacity before increasing the top tier's maximum size.

A cooldown before removing capacity avoids repeatedly reversing decisions during brief dips. Scheduling onto a few machines still depends on declared requests fitting, not merely on observed usage.
