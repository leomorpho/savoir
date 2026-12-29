# No, or maybe

**A Bloom filter answers "surely not here" or "maybe here", never a sure yes.** A no saves a disk read; a maybe still has to be checked.

## What it is

A **Bloom filter** is a small summary of a set of keys, held in memory. For each key added, it sets a few bits. To ask about a key, it looks at that key's bits.

- Any bit unset: the key was never added. Skip the read.
- All bits set: maybe. Other keys may have set those very bits.

A maybe that turns out wrong is a **false positive**. It costs a wasted read but never a wrong answer, because the real data is checked.

## When it helps

It helps when many lookups are for keys that are **not** in the file, as when a store must search several files and only one holds the key.

It does not help:

- for a key that is in that file: you read it anyway
- for "all keys between these two", since it knows only exact keys

More memory per key means fewer false positives, with smaller gains each time.

## In RocksDB

Each sorted file can carry a Bloom filter, sized in bits per key. By default it holds whole keys and serves single-key lookups. A **prefix** filter can additionally help searches that stay within one key prefix.
