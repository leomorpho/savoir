# The crash window

Doing a piece of work and recording that it is done are two separate actions. **A crash between them means either doing the work again or never doing it.** No amount of care removes this gap; it can only be made harmless.

## Why care does not close it

A program charges a card, then writes "charged" in its own database. It dies in between. On restart, the database says nothing, and that looks exactly like never having charged.

Writing "charged" first only moves the gap: die before charging, and the record claims work that never happened.

The other system and your database are two places. Nothing updates both in one all-or-nothing action. A faster machine, more checks or a longer wait make the gap rarer or later, never gone.

## Choose which mistake, then soften it

**Do, then record** repeats work after a crash. This is **at-least-once**. **Record, then do** loses work: **at-most-once**.

Usually repeating is better, if a repeat changes nothing. That property is called **idempotent**. For a charge, send the same request ID every time, so the payment service can recognise the repeat.

![A worker, a record book and an outside service. Change the order, the crash point and the ID, then run.](lab:trace)

## In Temporal

An **activity** is a step that does outside work. A **worker**, the process running it, can crash after the activity succeeds but before telling Temporal, and with retries the activity then runs again. So Temporal recommends that activities be idempotent.
