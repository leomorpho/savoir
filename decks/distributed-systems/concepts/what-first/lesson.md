# What happened first

**Clocks on different machines disagree, so their timestamps cannot settle what happened first. Cause and effect can: a message is always sent before it is received.**

## What can be known

A **timestamp** is the time a machine's clock showed. Two clocks can be off by more than the gap between two events. Here B replies to A, and its clock runs behind. Write the log, then change what it sorts by.

![Interactive model: A asks, B replies, and a log lists both. You set the clock of B, the message and what the log sorts by.](lab:stamp)

Event A surely came before event B if both happened on one machine, A first, if A sent a message that B received, or if a chain of such steps leads from A to B.

If there is no chain either way, the events are **concurrent**: neither could have known of the other. That does not mean they happened at the same instant.

## Counting instead of timing

Each machine can keep a counter. It adds one for each event and sends the number with each message. The receiver jumps past that number.

A cause then always has a smaller number than its effect. The reverse does not hold: a smaller number does not show that one event caused the other. Here no message is sent. Write the log, then give every machine its own counter.

![Interactive model: two unrelated events. One counter still lists one first, while a counter for every machine shows that neither came first.](lab:apart)
