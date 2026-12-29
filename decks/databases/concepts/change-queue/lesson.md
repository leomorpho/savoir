# A quick change that stops everything

**A table change that takes milliseconds can freeze a busy table, because everyone queues behind it while it waits.** Give up quickly and try again.

## The queue

Many table changes need an **exclusive lock**: for a brief moment, nobody else may use the table. To get it, the change waits for everyone already using it.

Now add one long report. The change waits for the report. New queries arrive. Each could run beside the report, but they line up **behind the waiting change**, so that it is not starved for ever.

One slow query plus one tiny change, and the table stops answering.

## What to do

- Set a short **lock timeout**: if the lock does not come quickly, the change gives up, and the queue drains.
- Retry later, a few times.
- Check for long transactions first. A lock is held until its transaction ends, so keep the change in a short one.
- **Split big changes.** A step that rewrites or scans a whole table while holding the lock is not brief. Add the new thing empty, fill it in small batches, then enforce the rule.


![A running report, a waiting table change and new readers form one line. Change how the change waits and when the report ends: a waiting change holds every reader back; once it steps out, they share the table with the report.](lab:trace)

## In PostgreSQL

`ALTER TABLE` takes an `ACCESS EXCLUSIVE` lock unless the documentation says otherwise for that form. `lock_timeout` aborts a statement that waits too long for a lock. A check or foreign key can be added as `NOT VALID` and checked later with `VALIDATE CONSTRAINT`.
