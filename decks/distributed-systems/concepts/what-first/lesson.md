# What happened first

**Clocks on different machines disagree, so their timestamps cannot settle what happened first. Cause and effect can: a message is always sent before it is received.**

## What can be known

A **timestamp** is the time a machine's clock showed. Two clocks can be off by more than the gap between two events.

Event A surely came before event B if:

- both happened on one machine, A first
- A sent a message and B received it
- there is a chain of such steps from A to B

If there is no chain either way, the events are **concurrent**: neither could have known of the other. That does not mean they happened at the same instant.

## Counting instead of timing

Each machine can keep a counter. It adds one for each event and sends the number with each message. The receiver jumps past that number.

A cause then always has a smaller number than its effect. The reverse does not hold: a smaller number does not show that one event caused the other. Telling those apart takes more, such as a counter for every machine.
