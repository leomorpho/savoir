# Splitting data

When data outgrows one machine, it is cut into **partitions**, slices held on different machines. **The key you split by decides which machine gets the load, and all traffic for one key lands in one place.**

![Three shards and a line of new records, most from one big customer. Change the partition key and the query, then watch where records pile up and which are found.](lab:flow)

## Two ways to split

- **By range:** neighbouring keys stay together, so "all of Monday's orders" is cheap. But if the key is the time, every new write goes to the last partition.
- **By hash:** a **hash** turns a key into a scrambled number that picks the partition. Writes spread out, but neighbours are scattered, so a range question must ask every partition.

## What hashing cannot do

Hashing spreads **different** keys. A single very popular key, a **hot key**, still goes to one partition, however many machines you add.

For a key with many reads, keep copies or a cache. For one with many writes, split it into several keys, say by adding a small random number. Reading it then means fetching all the parts and combining them.

## Choosing a key

A good key has many values, none much busier than the rest, and appears in your common questions. A question that does not name it has to ask every partition.
