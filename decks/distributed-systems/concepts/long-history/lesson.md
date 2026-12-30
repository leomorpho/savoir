# Histories that grow

A long run keeps a **history**: the record of every step, used to rebuild it by **replay**. **Before it grows too large, carry a short summary of the current state forward and start a new record.**

## Why size matters

A longer history is not only more storage. Rebuilding the run means reading all of it, so every restart gets slower. Systems also set a hard limit and end a run that passes it. Watch a loop that never starts fresh, then start fresh every four rounds and compare.

![Interactive model: a looping run adds a page per round, then its machine crashes and rereads them. You set how often it starts fresh and what it hands over.](lab:grow)

## Start fresh, keep what matters

The run ends itself on purpose and starts a new record. The new run knows **only what you hand it**. This one leaves the total behind. Run it, then hand the total over.

![Interactive model: the same loop, starting fresh every 4 rounds without handing over the total. Change what is handed to the new record.](lab:forget)

Hand over where things stand and what is still to do, such as totals and unhandled requests. Leave out the story of how you got there, and pass a large file as a reference.

Switch at a safe moment, when no step or message is half done, well before the limit.

## In Temporal

This is **Continue-As-New**: the same Workflow ID, a new Run ID and its own history, with state passed as arguments. A history that passes 51,200 events gets the workflow terminated.
