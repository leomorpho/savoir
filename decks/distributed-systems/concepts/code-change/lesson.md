# Changing code under running work

Some runs last days or weeks. A run is often rebuilt by **replay**: its code runs again and must ask for the same steps as the **history**, the record of what it did. So **new code must still make the old decisions for old runs.**

## A deploy reaches runs that already started

A run reserved stock, paid, and now waits. You deploy code that checks for fraud before paying. Which kinds of protection let the old run go on?

![Change Protection to see which code matches the waiting run's history. The change adds a fraud check before paying.](lab:deploy)

Trouble comes from adding, removing or reordering steps a run has already passed. It often shows late: a waiting run is only replayed when it next wakes.

## Keep both paths

A **guard** tells the code which path to take. On first reaching the change, it records a **marker** (◆), a note in the history, and takes the new path. If the history already went past that point without a marker, replay takes the old path. Which path does each run take?

![A guard keeps both paths for the fraud check. Change Run began to compare a run that began before the deploy with one that began after.](lab:keep)

Another way is to keep each run on the version of the code it started with, and leave that version running until those runs finish.

## In Temporal

A replayed **workflow** (a long run) whose code no longer matches its **Event History** gets a non-determinism error. The Python `patched()` call keeps both paths: new runs record a marker and get the new one, while replay of a history without it gets the old one.
