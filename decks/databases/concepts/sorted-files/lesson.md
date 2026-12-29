# Two ways to store

**Storing data to make writes cheap makes something else dearer: reads, disk space or later rewriting.** No layout is best at all of them.

## Update in place

Each key has one spot on disk, and a change overwrites it. Finding a key is direct. But changes to many different keys mean many small writes scattered across the disk.

## Write new sorted files

Changes are collected in memory (and logged for safety), then written out in one go as a **sorted file** that is never edited. Writing is cheap.

The price comes later:

- A key may be in any of several files, so a read may check more than one.
- Old values stay on disk, taking space.
- Files must be **merged** now and then, which rewrites data that was already written.

Merging eagerly keeps few files: better reads and space, more rewriting. Merging lazily rewrites less: cheaper writes, more files and more wasted space.

## Choosing

Look at your workload. A flood of new events favours sorted files. Mostly reading, with few changes, is well served by updating in place. Measure both with realistic data.

![Three file runs contain labelled A, B and C versions. Lazy merging leaves the old runs visible; eager merging rewrites the surviving versions into one run. In-place updates overwrite one current location. Compare lookup locations and rewriting.](lab:main)

## In RocksDB

Writes go to a **memtable** in memory, then to sorted files, merged by **compaction**. Leveled compaction keeps space low at the cost of more read and write work. Universal (tiered) compaction writes less, at the cost of reads and space.
