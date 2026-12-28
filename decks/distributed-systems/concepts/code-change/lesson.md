# Changing code under running work

Some runs last days or weeks. A run is often rebuilt by **replay**: its code runs again and must ask for the same steps as the **history**, the record of what it did. So **new code must still make the old decisions for old runs.**

## A deploy reaches runs that already started

A run reserved stock, then paid, and now waits for delivery. You deploy code that checks for fraud before paying. When the run is rebuilt, the code asks for "check fraud" where the history says "pay". They disagree, and the run cannot continue.

Trouble comes from adding, removing or reordering recorded steps. It often shows late: a waiting run is only replayed when it next wakes.

## Keep both paths

The code needs to know which kind of run it is in. On reaching the change, it records a **marker**, a note in the history, and takes the new path. When replaying a history that passed that point without a marker, it takes the old path.

Another way is to keep each run on the version of the code it started with, and leave that version running until those runs finish.

## In Temporal

A replayed **workflow** (a long run) whose code no longer matches its **Event History** gets a non-determinism error. The Python `patched()` call keeps both paths: new runs record a marker and get the new one, while replay of a history without it gets the old one.
