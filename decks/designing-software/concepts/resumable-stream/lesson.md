# Reconnect from a durable position

**A connection is temporary, so it cannot tell what arrived.** Recovery needs an ordered history and a position that says how far the receiver really got.

## Where to resume

A server keeps messages in order. The phone confirms each one, and after a reconnect the server resends what follows the last confirmation. The phone crashes while it handles message 2.

![Change whether the phone confirms first or saves first, then see what is left after the crash and reconnect.](lab:drop)

Confirm only after the effect is saved. Then a crash can cause a repeat, never a gap. So the phone must handle repeats, here by skipping numbers it has seen.

## Bound the promise

Number messages within the scope that needs order, such as one conversation. Clock times can tie or disagree. A reconnect may reach another gateway, so the position must not live in the old socket.

History is not kept forever. A client older than the oldest kept message needs a fresh **snapshot**, a full copy of the current state.

A one-way event stream or a two-way socket does not give replay, order or exactly-once effects. Your application has to provide them.
