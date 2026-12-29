# When the old path can go

After a change, the code holds an old path for old runs and a new path for new ones. **The old path can go only when no history that might still be replayed needs it.** The date of the deploy tells you nothing.

## New runs moving on is not enough

A **run** is one execution, and its **history** records what it did, so that **replay** can rebuild it by running the code again.

Every run started today takes the new path. Yet a run from last month may be waiting for a reply. It needs the old path when it wakes. So the question is about the **oldest** run still open, not the newest.

A finished run can also matter. If someone can still ask about it, and answering means replaying it, its history still needs matching code.

## Remove in stages

A run that took the new path has a **marker** in its history: a note saying "this run passed the change".

1. Both paths, chosen by the marker.
2. Once no old run is left: delete the old path, but still accept the marker.
3. Once no history with the marker is left: delete that too.

![A sleeping run, its saved history and two pieces of old code. Change the run, the history and what you remove, then run.](lab:trace)

## In Temporal

Temporal's Python guide follows these stages with `patched()`, then `deprecate_patch()`, then neither. It waits for runs from before the patch to **leave retention**, the period a finished run's history is kept.
