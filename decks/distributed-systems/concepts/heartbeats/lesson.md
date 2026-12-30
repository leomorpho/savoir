# Heartbeats

A **worker** is a process doing a job. A **heartbeat** is its repeated message "still here". **Silence means only that no message arrived: the worker may be dead, slow or cut off, and still working.**

## Why silence is all there is

A dead worker sends nothing. The monitor sets a **timeout**: after this much silence, it gives the job to another worker.

A frozen worker or a broken link is just as silent. A worker can wake up unaware it was replaced. Can a longer timeout keep both workers from doing the same job?

![A pauses for 4 minutes. If called, B resumes from the last report. Change Timeout and watch whether B starts before A reports again.](lab:pause)

It can for this pause, but the next one may last longer. So make a second run harmless, or have the storage refuse the old worker's late writes.

## Choosing the limit

A short timeout can replace a slow worker. A long one leaves stalled jobs waiting. Start from delays you measure, though a pause can always last longer. Here A stops for good. Can B finish on time using A's last report?

![B takes over after 7 minutes of silence. Set Worker B to Resumes or Restarts and see whether the job finishes by 16 minutes.](lab:dead)

## What a heartbeat proves

Only that the code which sends it is running. If a separate timer sends it, the job can be stuck while the heartbeats go on. Send it from the work itself, as it advances. It can also carry progress, so a new worker resumes near that point.

## In Temporal

A long **activity** (a step doing outside work) can heartbeat. If its **Heartbeat Timeout** passes in silence, the attempt fails and may be retried. The next attempt receives the details of the last heartbeat the service recorded. A timed-out attempt's code is not stopped by the service.
