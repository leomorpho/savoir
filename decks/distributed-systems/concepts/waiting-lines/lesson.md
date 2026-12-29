# Waiting lines

**Waiting time climbs sharply well before workers are fully busy.** A **worker** does one job at a time; jobs that find all workers busy wait in a line, the **queue**. A little spare capacity is what keeps that line short.


![Requests arrive and wait before workers can serve them. Change the blue controls for arrivals, queue policy or workers, then run to compare waiting work, abandoned requests and useful completions over time.](lab:busy)

![Requests arrive and wait before workers can serve them. Change the blue controls for arrivals, queue policy or workers, then run to compare waiting work, abandoned requests and useful completions over time.](lab:slow)

## Busy is not the same as healthy

Jobs do not arrive evenly. They bunch, and some take longer. A bunch makes a line, and only **spare** capacity, what is left after the new arrivals, can work it off.

A worker busy half the time clears a bunch quickly. One busy 95% of the time has almost nothing left, so each bunch piles onto the last. A small rise in traffic then adds a large delay. The more uneven the work, the sooner this starts.

## Waiting or working?

A job's total time has two parts: **waiting** for a worker, and **being worked on**. Measure them apart.

- Waiting grew: not enough free workers for what arrives, or work now takes longer and fills them.
- Only working grew, with no waiting: more workers will not make any one job faster.

The **age of the oldest waiting job** shows what users feel better than the length of the line.

## In Temporal

The wait has a name: **schedule-to-start latency**, the time from when a task is put in a queue to when a worker starts it.
