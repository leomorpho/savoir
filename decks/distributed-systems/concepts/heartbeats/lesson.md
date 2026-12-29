# Heartbeats

A **worker** is a process doing a job. A **heartbeat** is its repeated message "still here". **Silence means only that no message arrived: the worker may be dead, slow or cut off, and still working.**

## Why silence is all there is

A dead worker sends nothing, not even "I died". So whoever hands out jobs sets a limit: after this much silence, give the job to another worker.

A frozen process, or a broken network link, is just as silent. It can wake up, not knowing it was replaced, and then two workers do one job. Start the job here, then tap the monitor to make it wait longer.

![Interactive model: worker A pauses, the monitor counts the silence and starts worker B, and A wakes up and works too. You set how long the monitor waits, what happens to A, and where B starts.](lab:pause)

So make a second run harmless, or have the storage refuse the old worker's late writes.

## Choosing the limit

A short limit often replaces workers that were only slow. A long one leaves dead jobs waiting. No value is right for certain, because a network delay has no upper limit. So start from the delays you measure, not from a round number. Here A dies. Find a limit that gets the job done in time.

![Interactive model: worker A dies and the monitor waits very long, so worker B starts late and the job misses its due time. A shorter wait, or resuming from the last report, helps.](lab:dead)

## What a heartbeat proves

Only that the code which sends it is running. If a separate timer sends it, the job can be stuck while the heartbeats go on. Send it from the work itself, as it advances. It can also carry progress, so a new worker resumes near that point.

## In Temporal

A long **activity** (a step doing outside work) can heartbeat. If its **Heartbeat Timeout** passes in silence, the attempt fails and may be retried. The next attempt receives the details of the last heartbeat the service recorded. A timed-out attempt's code is not stopped by the service.
