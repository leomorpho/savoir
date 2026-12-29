# Reading enough copies

**Without a leader, a read surely meets the latest confirmed write only if the copies written plus the copies read outnumber all copies.** A **leader** would be one copy in charge of all changes.

![Three copies of the data, with a strip showing which ones the write reaches and which ones the read asks. Change both sizes and watch whether the reader gets the new value.](lab:flow)

## Why they must share a copy

Here a write goes to the copies and is confirmed once enough of them answer. A read asks several copies and takes the newest value, told apart by a **version number**.

With three copies, confirm writes after two and read from two: any two readers' copies include at least one that took the write. Read just one copy, and you may pick the one that missed it, even though most have it.

This assumes reads and writes use the same set of copies, with no stand-ins for unreachable ones.

## Overlap is not the whole story

A write still in progress may sit on one copy only. It is not confirmed. A read that happens to ask that copy returns the new value. A later read that asks others returns the old one. The value appeared and then vanished.

To stop this, a reader can copy the newest value to enough other copies before returning it.

## In Cassandra

You pick a **consistency level** for each request. QUORUM means a majority of the replicas. If the replicas written plus those read exceed the **replication factor**, as with QUORUM for both, acknowledged writes are visible to later reads.
