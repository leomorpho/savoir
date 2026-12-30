# Histories that grow

A long run keeps a **history**: the record of every step, used to rebuild it by **replay**. **Before it grows too large, carry a short summary of the current state forward and start a new record.**

## Why size matters

A longer history takes more time to read on restart. Systems can also end a run that passes a hard limit. How much does a fresh start leave to reread?

![The loop adds a page per round. It carries the total and waiting order forward and leaves old pages behind. Change Start fresh and watch the page count at the crash.](lab:grow)

## Start fresh, keep what matters

The run ends on purpose and starts a new record. The new run knows **only what you hand it**. What happens if the total stays behind?

![The loop starts fresh every 4 rounds. It keeps the waiting order and leaves old pages behind. Set Total to Drop or Keep and compare the totals at the end.](lab:forget)

Hand over where things stand and what is still to do, such as totals and unhandled requests. Leave out the story of how you got there, and pass a large file as a reference.

Switch at a safe moment, when no step or message is half done, well before the limit.

## In Temporal

This is **Continue-As-New**: the same Workflow ID, a new Run ID and its own history, with state passed as arguments. A history that passes 51,200 events gets the workflow terminated.
