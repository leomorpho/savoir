# Rollback needs current data too

**Keep one clear source of truth, and make rollback preserve every accepted write.** A routing flag cannot recover data that never reached the old store.

## Expand, move, contract

First expand the system so old and new code can coexist. Copy and synchronize the data, migrate readers and writers in compatible stages, then contract by removing old paths only after verification. The exact sequence depends on the contracts and where writes are authoritative.

At cutover, establish a barrier or ownership rule so two stores do not independently accept conflicting authoritative writes. Drain or account for in-flight operations and record the handover position. A short pause may be safer than pretending there is no boundary.

## Plan the return path

After new-only writes begin, the old store is stale. A safe return needs reverse replication, a replayable authoritative log or another verified reconciliation process before reads move back. Compatibility includes data meaning: a new representation may not fit the old code.

Set the rollback window and decision criteria before cutover. Once old compatibility or data synchronization ends, recovery may require a forward fix rather than an instant reversal.
