# Heartbeats

A **worker** is a process doing a job. A **heartbeat** is its repeated message "still here". **Silence means only that no message arrived: the worker may be dead, slow or cut off, and still working.**

## Why silence is all there is

A dead worker sends nothing, not even "I died". So whoever hands out jobs sets a limit: after this much silence, give the job to another worker.

A frozen process, or a broken network link, is just as silent. It can wake up and carry on, not knowing it was replaced. Then two workers do one job.

So make a second run harmless, or have the storage refuse the old worker's late writes.

## Choosing the limit

A short limit notices a death quickly and often replaces workers that were only slow. A long one is calmer and leaves dead jobs waiting. No value is right for certain, because a network delay has no upper limit. So start from the delays you measure, not from a round number.

## What a heartbeat proves

Only that the code which sends it is running. If a separate timer sends it, the job can be stuck while the heartbeats go on. Send it from the work itself, as it advances. It can also carry progress, so a new worker resumes near that point.

## In Temporal

A long **activity** (a step doing outside work) can heartbeat. If its **Heartbeat Timeout** passes in silence, the attempt fails and may be retried. The next attempt receives the details of the last heartbeat the service recorded. A timed-out attempt's code is not stopped by the service.
