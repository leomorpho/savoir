# Publishing data needs an order

**A shared value needs synchronization that orders the write before the read. Being small enough for one machine word does not make a data race correct.**

## Visibility is a relationship

Suppose one goroutine fills a result and then announces readiness. Another must observe that announcement through a synchronization operation before reading the result. Source-code order in two different goroutines is not itself a communication channel.

A lock, channel handoff or correctly used atomic publication can establish the needed ordering. The guarantee applies to writes before publication; later mutation needs its own protection.

A writer fills a result and raises a ready flag. A reader waits for the flag.

![Choose a plain flag, an atomic flag, or an atomic flag followed by one more write. Writer and reader are two columns with time running down. A solid arrow between them is a guaranteed order.](lab:run)

The arrow covers only what is above the store in the writer column.

## In Go

A send synchronizes with its corresponding receive. An atomic ready flag can publish a previously written ordinary field when a load observes the store, provided no unsynchronized later writes race with readers.

A buffered channel is not a universal barrier for everything after a send. Its capacity permits a producer to get ahead. Reason about the actual matching operations rather than treating any channel use as global synchronization.

Go constrains certain outcomes even for a racing single-word read, but that limited guarantee does not make the program race-free or provide a consistent view across several fields. Use the race detector to find exercised races, alongside a clear ownership design.
