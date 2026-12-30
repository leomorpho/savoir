# Waiting without holding anything

**A wait does not need a program that waits. It needs a saved note of what is being waited for, and something that wakes the job.**

## Sleeping in memory

A program that waits keeps its place on a worker. Four orders wait in memory all week. How many workers leave room for new work?

![Four orders wait in memory, and each worker has two slots. Change Workers and see whether a new order can get a slot.](lab:sleep)

A deploy puts a new version into use and can restart workers. Here there is room to spare. Which waits survive the restart?

![Two orders wait while a deploy restarts three workers. Set Keep waits to In memory or On disk. Watch which waits survive.](lab:deploy)

## Save and let go

Write down the job's state: what is done, what it waits for, and until when. Then stop. A **timer** kept in durable storage, or an arriving message such as "approved", wakes it. Any free worker loads the record and carries on.

While it waits, the job costs storage, not computing.

## Give every wait an end

An answer may never come. Set a deadline, and say what happens then: remind, escalate or give up.

The answer and the deadline can arrive close together. Decide once, in the saved record, which one counts.

## In Temporal

A **workflow** can wait on a **durable timer**, even for months, and workers use no extra resources while it waits. A waiting workflow can be removed from a worker and resumed later on the same or another one, for example when a message (a **Signal**) arrives.
