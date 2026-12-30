# Slower means fuller

**The number of requests in progress grows with how long each one takes, not only with how many arrive.** So a system can fill up while its traffic stays flat.

## Why

A request is **in progress**, or **in flight**, from the moment it starts until it is finished. If shoppers stay twice as long and arrive at the same rate, about twice as many are inside.

While a request waits for an answer it can hold a worker or a connection. A shared set of these is a **pool**. Each place in the pool is a **slot**. If a database gets slower, each request holds its place longer, and the pool fills.

![One request arrives per step, with four slots and no extra limit. Change Database speed to see whether the pool fills.](lab:trace)

## The trap

"We ran out of connections, so traffic must have grown." Check both numbers: how many arrive each second, and how long each takes. If only the time grew, look for what got slower.

## What helps

Make the slow part fast again, put a time limit on it, or start fewer requests. A bigger pool delays the moment it fills, but lets more requests pile onto a database that is already struggling.

![One request arrives per step and the database stays slow. Change Limit to see which requests get a slot and which get a quick no.](lab:limit)

## In Temporal

A **Worker** runs each activity in a **task slot**, and takes a new one only when a slot is free. Slower activities keep slots longer, so tasks can start waiting although no more arrive than before.
