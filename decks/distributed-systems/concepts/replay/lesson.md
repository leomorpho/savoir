# Replay

A **run** is one execution of a program. **Record the result of every outside step, and any machine can rebuild the run's state** by running the code again and reading those results back. This is called **replay**.

![A new worker, the history of finished steps and the bank. Change how recorded and unrecorded steps are handled, then run.](lab:flow)

## The record is not a photo of memory

The **history** is a list, kept outside the machine, of what has happened: "payment asked for", "payment returned receipt 7". It holds no variables and no copy of memory.

When a machine dies, another starts the code from the first line. At each outside step it looks in the history. If a result is there, the code gets it at once and the step is **not done again**. Loops, sums and decisions do run again, so the variables end up as before.

At the first step with no recorded result, replay is over and real work starts.

## What follows

A run that is only waiting needs no machine. Losing a machine delays the run, but loses nothing that was recorded.

Work whose result was never recorded is different: the history cannot tell whether it happened, so it may be done again.

## In Temporal

A run is a **workflow**, and its history is the **Event History**. Temporal does not restore memory from a snapshot: it runs the workflow code from the start, and reuses the recorded results of **activities** (its outside steps) without running them again. A machine that still holds the state in its cache need not start over.
