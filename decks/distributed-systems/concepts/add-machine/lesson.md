# Adding a machine

**Do not tie where a key lives to the number of machines. Adding a machine should move only the share of data that the newcomer takes over.**

## The tempting rule

Hash the key, divide by the number of machines, and use the **remainder** to pick one. It spreads well. But change the number and almost every key gets a different remainder. Nearly all the data has to move at once, and until it has, requests look in the wrong place.

## A level in between

Cut the data into many more **partitions** (slices) than there are machines. A key's partition never changes. A small table says which machine holds each partition.

A new machine takes a few whole partitions from the others, and the table is updated.

The number of partitions then limits how far you can grow, so choose it with room to spare. Other schemes, such as **consistent hashing**, also move only a small share.

## Moving is work

Copying data loads the machines doing the copying. Add machines before they are nearly full.

![Rows show key blocks grouped into machine bins A–D before and after adding a server. Remainder mapping scatters ownership changes; stable partitions move only the newcomer’s share. The final row shows whether the new owner actually has those copies. Copying and available headroom affect whether migration disrupts reads.](lab:trace)

## In Temporal

Workflows are spread over **history shards** by hashing their IDs. The number of shards is set when the service is first configured and cannot be changed, while the number of servers that run them can.
