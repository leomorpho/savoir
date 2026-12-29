# Reconnect from a durable position

**A connection is temporary; a recoverable stream needs an ordered history and a client position.** Reconnecting alone cannot identify what was missed.

## Route and order

A gateway holds a device's active connection. Delivery needs a directory or routing mechanism that finds that gateway, and a plan for stale routing when it disappears. The socket is not durable storage.

Use a sequence within the scope that needs ordering, such as a conversation. Wall-clock timestamps can tie or disagree and are not proof of causal order. The receiver tracks the last durably applied sequence and requests later items on reconnect. Delivery can repeat, so applying an event must tolerate duplicates.

## Bound the promise

Define how long history is retained. A client older than the retained position needs a snapshot or resynchronization, rather than an impossible replay. Separate transport receipt from durable application when acknowledging progress.

One-way server streams and two-way sockets suit different interactions, but neither automatically supplies durable replay, ordering or exactly-once effects. Those are application-level promises.
