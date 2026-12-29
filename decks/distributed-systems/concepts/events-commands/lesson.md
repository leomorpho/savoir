# Events or commands

An **event** says what happened: "order placed". A **command** asks for something: "send the receipt". **Events stop the sender naming who reacts, but the dependencies remain, and someone still has to own the whole process.**

## What events give

The sender publishes and moves on. New listeners can join without changing it. A listener that is down catches up later.

## What they do not remove

Listeners still rely on what the event contains and means. Change it and they break, though the sender never calls them.

If payment waits for "order placed", shipping for "payment taken", and so on, the process exists only as a chain of reactions. When one link stays silent, nobody is waiting for it, so nobody notices.

## Choosing

Use events for "others may care". Where steps **must** all happen, or be undone, give one part the job: it sends commands, tracks which are done, sets time limits and handles failures. That part is one more thing to build, and it knows the whole flow.

![A chain of desks passing events across a gap, with or without an owner and a deadline. Change the three settings, then run.](lab:trace)

## In Temporal

A **workflow** is that part: the sequence of steps is written as code in one place.
