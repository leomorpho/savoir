# Deleting makes more to store

**In a store that only adds files, a delete first adds a record; space comes back only after files are merged.** Fall behind on merging and everything suffers.

## A delete is a write

The store never edits a written file. To delete a key, it writes a **deletion marker** saying "this is gone". The old value is still on disk, under the marker.

Reads must notice the marker. Deleting a large range of items one by one can leave a reader stepping over heaps of markers.

A **merge** reads several files and writes new ones without the dead data. Only then is space freed. The marker itself must be kept while an older copy of the key might survive elsewhere.

## The debt

Writing is cheap because tidying is postponed, not avoided. If new data arrives faster than merging can handle:

- files pile up, so reads slow down
- dead data takes more space
- the store slows or stops incoming writes to catch up

Short speed tests often end before the bill arrives.

## What to do

Leave spare disk and disk speed for merging. Watch the backlog. To drop old data in bulk, group it so whole files or tables can be discarded.


![Files drop onto a pile every round and a press merges what its capacity allows. Change the arrival rate and capacity and see whether the pile stays empty or climbs.](lab:trace)

## In Cassandra

A delete writes a **tombstone**. Compaction can remove it only after a grace period, `gc_grace_seconds`, ten days by default, which gives copies that missed the delete time to be repaired.
