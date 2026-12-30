# What happened first

**Clocks on different machines disagree, so their timestamps cannot settle what happened first. Cause and effect can: a message is always sent before it is received.**

## What can be known

A **timestamp** is the time a machine's clock showed. Two clocks can be off by more than the gap between events. Here B replies to A, and B's clock runs behind. Which sort puts the question first?

![A asks, then B replies. Change Sort the log by to compare timestamps with counts while B's clock stays behind.](lab:stamp)

Event A surely came before event B if both happened on one machine, A first, if A sent a message that B received, or if a chain of such steps leads from A to B.

If there is no chain either way, the events are **concurrent**: neither could have known of the other. That does not mean they happened at the same instant.

## Counting instead of timing

Each machine can keep a counter. It adds one for each event and sends the number with each message. The receiver jumps past that number.

A cause always has a smaller number than its effect. A smaller number alone tells you little: one counter also gives unrelated events an order.

With a counter per machine, a message carries what its sender has seen. Can the log tell when B has seen A's event?

![The log sorts by one counter per machine. Change Message to see when the log can put A before B.](lab:apart)
