# The reader that holds up cleaning

**A transaction that only reads, left open with a fixed view, can stop the database from clearing out old data.** Tables then grow and slow down for everybody.

## Why old versions exist

Many databases do not overwrite a row. An update writes a new **version** and keeps the old one for a while. This way a reader can go on seeing the old version while a writer makes the new one, and neither waits.

A **snapshot** is the fixed view a transaction reads from. An old version must be kept while some snapshot might still need it.

## The forgotten transaction

Later, a **cleanup** process frees versions nobody can see any more.

An analyst opens a transaction with a fixed view, reads once, and goes to lunch. Run the updates. Then try cleaning more often.

![The reader stays open with no idle timeout. Set Cleanup to At the end or Each write and watch which old copies survive.](lab:lunch)

Cleanup cannot remove anything that became old since that view was taken, even in busy tables, if it cannot rule out that the reader will ask. Queries wade through the pile. No locks are in anyone's way, so nothing looks blocked.

## What to do

End the transaction before waiting for a person or a slow service. Set an idle timeout, which ends a transaction after a period of no work. Run long reports elsewhere or in pieces.

![Cleanup runs after each write and there is no idle timeout. Change Reader to Closes and watch what happens to the pile.](lab:close)

## In PostgreSQL

`VACUUM` cannot remove a row version that an open transaction may still see. At **Repeatable Read**, the snapshot lasts the whole transaction. `idle_in_transaction_session_timeout` ends sessions that sit idle inside one. Space freed by plain `VACUUM` is mostly reused, not returned to the operating system.
