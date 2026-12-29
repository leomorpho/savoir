# Pull and backpressure

**Let workers take a job only when they have room, and give the waiting line a limit.** A **worker** does jobs; jobs wait in a **queue** until one takes them.

![Trace Sender, Worker, Waiting. Change dispatch and queue; run to see how the resulting states change.](lab:flow)

## Push or pull

If jobs are **pushed** to workers, the sender decides the pace, and a busy worker can be buried. If workers **pull**, each asks for the next job when it is free.

A worker that grabs many jobs ahead undoes this: they sit behind its slow job while others are idle.

## A queue only postpones

A queue absorbs a burst. It does not add capacity. If jobs keep arriving faster than they are done, any queue grows, and each job waits longer, until nobody wants the result.

So set a **bound**, a largest size. When it is full, choose: refuse the new job, make the sender wait, or drop jobs that are no longer worth doing. Making the sender slow down is called **backpressure**.

A limit must cover what piles up. Limiting how many jobs run at once does not limit how many are accepted and held in memory.

## In Temporal

A **worker** asks a **task queue** for work only when it has spare capacity. Each task it runs occupies one of its **slots**, and the number of slots limits how much it does at once.
