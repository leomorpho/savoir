# The log comes first

**A confirmed change is first recorded in a log on disk; the tables themselves can be updated later.** After a crash, the database reads the log and repeats what is missing.

## Why a log

A **log** here is a file that is only added to at the end. When you commit, the database makes sure the description of your change is safely in the log, then says "done".

The changed table data may still be only in memory. That is fine: the log can rebuild it.

It sounds like writing twice, yet it saves work at commit time. Adding to the end of one file is much quicker than updating many scattered places, and one changed page can collect many changes before it is written once.

## After a crash

The database replays the log from a known good point, applying changes that had not reached the table files.

## Checkpoints

A **checkpoint** writes all changed data held in memory out to the table files. Replay then starts from there, and older log can be discarded or archived.

- Frequent checkpoints: shorter recovery, more writing during normal work.
- Rare checkpoints: less writing, longer recovery, more log kept.


![A change sits in memory; the log and table are on disk behind a power cut line. Change what confirmation waits for and what happens next: after the crash, a kept log block replays into the table, or the change is gone.](lab:trace)

## In PostgreSQL

This is the **write-ahead log** (WAL). `checkpoint_timeout` and `max_wal_size` control how often checkpoints happen, and `checkpoint_completion_target` spreads their writing over time to soften the burst.
