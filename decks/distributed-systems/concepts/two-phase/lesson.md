# Everyone votes, then waits

**In two-phase commit, a participant that has voted yes may neither commit nor cancel on its own.** All-or-nothing across several systems is bought with waiting.

![A coordinator and two participants whose rows are locked in cages. Change what one participant does alone and whether the decision can be read, then watch how both end.](lab:flow)

## The two phases

Several **participants**, say two databases, must all apply a change or none. A **coordinator** runs the vote.

1. **Prepare:** the coordinator asks each, "can you commit?". A participant saves what it needs on disk and votes yes or no. Yes is a promise: "I can commit even after a crash, and I will do what you decide."
2. **Decide:** if all said yes, the coordinator records "commit", otherwise "cancel", and tells everyone.

## Silence after yes

Before voting yes, a participant may give up alone. After, it cannot know whether the coordinator decided commit and already told someone else. Cancelling could leave one side committed and the other not.

So it waits, and keeps its **locks**, which stop others from changing the same data. It is **in doubt** until it learns the decision.

## What it does not solve

Two-phase commit gives one shared outcome. It does not remove failures. A lost coordinator leaves data locked, and one slow participant delays all. That is why the coordinator's record must survive, and why stuck transactions need watching.

## In PostgreSQL

`PREPARE TRANSACTION` stores a transaction on disk, to be ended later with `COMMIT PREPARED` or `ROLLBACK PREPARED`, normally by an external transaction manager. Meanwhile it keeps its locks. The feature is off while `max_prepared_transactions` is zero, the default.
