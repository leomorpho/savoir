# Changing code under running work

Some runs last days or weeks. A run is often rebuilt by **replay**: its code runs again and must ask for the same steps as the **history**, the record of what it did. So **new code must still make the old decisions for old runs.**

## A deploy reaches runs that already started

A run reserved stock, paid, and now waits. You deploy code that checks for fraud before paying. Replay it.

![Interactive model: the history of a waiting run beside the new code, compared step by step. You set the change, the protection and when the run began.](lab:deploy)

Trouble comes from adding, removing or reordering steps a run has already passed. It often shows late: a waiting run is only replayed when it next wakes.

## Keep both paths

A **guard** tells the code which kind of run it is in. On reaching the change, it records a **marker** (◆), a note in the history, and takes the new path. When replaying a history that passed that point without a marker, it takes the old path. Below is a run begun after the deploy. Replay it, then tap the history to get the old run.

![Interactive model: the same code with a guard. A run begun after the deploy has a marker and takes the new path, an older run takes the old one.](lab:keep)

Another way is to keep each run on the version of the code it started with, and leave that version running until those runs finish.

## In Temporal

A replayed **workflow** (a long run) whose code no longer matches its **Event History** gets a non-determinism error. The Python `patched()` call keeps both paths: new runs record a marker and get the new one, while replay of a history without it gets the old one.
