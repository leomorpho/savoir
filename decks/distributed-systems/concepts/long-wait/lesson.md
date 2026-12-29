# Waiting without holding anything

**A wait does not need a program that waits. It needs a saved note of what is being waited for, and something that wakes the job.**

## Sleeping in memory

A program that waits keeps its place on a worker. Here four orders wait for a manager, and new orders arrive. Run the week.

![Interactive model: orders wait for a manager on workers with two places each. You set the number of workers, how many orders wait, whether waits are saved records, and whether a deploy happens.](lab:sleep)

A restart or a deploy also ends such a wait, and it is forgotten. Here there is room, but a deploy comes. Run it, then keep the waits as saved records.

![Interactive model: the same workers with room to spare, and a deploy during the wait. Waits in memory are wiped, saved records stay. You can change how waits are kept.](lab:deploy)

## Save and let go

Write down the job's state: what is done, what it waits for, and until when. Then stop. A **timer** kept in durable storage, or an arriving message such as "approved", wakes it. Any free worker loads the record and carries on.

While it waits, the job costs storage, not computing.

## Give every wait an end

An answer may never come. Set a deadline, and say what happens then: remind, escalate or give up.

The answer and the deadline can arrive close together. Decide once, in the saved record, which one counts.

## In Temporal

A **workflow** can wait on a **durable timer**, even for months, and workers use no extra resources while it waits. A waiting workflow can be removed from a worker and resumed later on the same or another one, for example when a message (a **Signal**) arrives.
