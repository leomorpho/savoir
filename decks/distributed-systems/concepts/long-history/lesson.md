# Histories that grow

A long run keeps a **history**: the record of every step, used to rebuild it by **replay**. **Before it grows too large, carry a short summary of the current state forward and start a new record.**

## Why size matters

A longer history is not only more storage. Rebuilding the run means reading and replaying all of it, so every restart gets slower. Systems also set a hard limit and end a run that passes it.

A job that loops forever, checking an inbox each hour, grows without end.

## Start fresh, keep what matters

The run ends itself on purpose and starts a new one with an empty history. The new run knows **only what you hand it**.

So decide what the next run needs: the current position, running totals, work still waiting. Leave out the story of how you got there.

Choose a safe moment, when no step is half done and no message is half handled. Do it well before the limit.

A large item, such as a file, is better stored elsewhere and passed as a reference to it.

## In Temporal

This is **Continue-As-New**: the same Workflow ID, a new Run ID and its own history, with state passed as arguments. A history that passes 51,200 events gets the workflow terminated.
