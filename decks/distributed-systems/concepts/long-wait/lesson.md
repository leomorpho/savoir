# Waiting without holding anything

**A wait does not need a program that waits. It needs a saved note of what is being waited for, and something that wakes the job.**

## Sleeping in memory

A program that sleeps for three days must stay alive for three days. A restart or a deploy ends the sleep, and it is forgotten. A thousand such jobs hold a thousand places that others could use.

## Save and let go

Instead, write down the job's state: what is done, what it waits for, and until when. Then stop.

A **timer** kept in durable storage, or an arriving message such as "approved", wakes it. Any free machine loads the record and carries on.

While it waits, the job costs storage, not computing.

## Give every wait an end

An answer may never come. Set a deadline, and say what happens then: remind, escalate or give up.

The answer and the deadline can arrive close together. Decide once, in the saved record, which one counts.

## In Temporal

A **workflow** can wait on a **durable timer**, even for months, and workers use no extra resources while it waits. A waiting workflow can be removed from a worker and resumed later on the same or another one, for example when a message (a **Signal**) arrives.
