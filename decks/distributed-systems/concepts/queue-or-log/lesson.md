# Queue or log

**A queue hands each message to one worker and removes it once done. A log keeps messages, and each group of readers only moves its own position.** Choose by whether someone must read them again later.

![Six past events on a belt and the billing reader. Change how events are stored and who reads again, then watch which of them are still there.](lab:flow)

## A queue: work to be done

Several **workers** (programs doing jobs) take from one queue. Each message goes to one of them. When the worker confirms it is done, the message is deleted. If it dies first, another gets it.

So adding workers shares the work. It does not give each of them a copy. If two systems both need every message, each needs its own queue with its own copy.

## A log: a record of what happened

A **log** keeps messages in order, whether or not anyone has read them. A group of readers remembers how far it has got, its **position**. Reading changes nothing for other groups.

A reader can move back and read again, for example after fixing a bug. A new group can start from old messages.

A log does not keep everything for ever. Old messages are removed after a set time or size, even if a slow reader never saw them.

## Which one

Each job done once, then forgotten: a queue fits. Several independent readers, replay, or readers not yet invented: a log fits.

## In Kafka

A **topic** keeps records until its retention limits, such as `retention.ms`, remove old ones, whether or not they were read. Each **consumer group** keeps its own **offset** in each partition and can rewind it.
