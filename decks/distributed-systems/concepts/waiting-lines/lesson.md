# Waiting lines

**Waiting time climbs sharply well before workers are fully busy.** A **worker** does one job at a time. Jobs that find all workers busy wait in a line, the **queue**. A little spare capacity is what keeps that line short.

## Busy is not the same as healthy

Jobs do not arrive evenly. They bunch, and some take longer. A bunch makes a line, and only **spare** capacity, what is left after the new arrivals, can work it off.

A worker busy half the time clears a bunch quickly. At 95% busy, one bunch can still be there when the next arrives. A small rise in traffic can then add a long delay.

![Two workers use a fast database. Change Traffic and watch the white waiting bars grow as jobs come in bunches.](lab:busy)

## Waiting or working?

Measure a job’s **wait** and **work time** separately.

- A longer wait means too few workers are free when jobs arrive.
- More workers can shorten the wait. They cannot speed up the work itself.

![Traffic stays calm and the database stays slow. Change Workers to see whether any job can finish within 6 s.](lab:slow)

The **age of the oldest waiting job** shows what users feel better than the length of the line.

## In Temporal

The wait has a name: **schedule-to-start latency**, the time from when a task is put in a queue to when a worker starts it.
