# When more workers make it worse

**Adding workers helps only while workers are what is missing.** If they all depend on something shared and full, more workers crowd it, and the total finished per minute can go **down**.

![Workers, the doors of a shared service and the pile of useful answers. Change the workers and the service, then run.](lab:flow)

## The shared thing sets the limit

A **worker** does one job at a time. Most jobs need something all workers share: a database, another company's service, a lock (a gate that lets one in at a time).

Once that is at its limit, a new worker adds no output. It adds one more caller. Calls slow down, some exceed their time limit and are thrown away half done, and are then tried again. The shared thing now spends effort on work that never counts.

Workers can also cost something just by existing: each may hold a database connection, or need to coordinate with the others.

## Look at what they are waiting for

A long line alone does not say "add workers". Ask what a busy worker is doing. If it is waiting on the shared thing, make that faster or ask less of it, and **cap** how many call it at once. A smaller number of workers can finish more.

## In Temporal

Temporal's docs warn that too many tasks at once can run a worker out of memory, and that setting the number of **pollers** (requests asking the queue for work) by hand too high or too low hurts performance.
