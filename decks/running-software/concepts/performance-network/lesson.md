# Connections consume queues and state

**A network limit can be a queue or connection state, not just bytes per second.** Find the stage where work stops moving.

## The accept queue

A server keeps new connections in an **accept queue** until the program picks them up. When the queue is full, the next client gets no place and must try again or give up.

Seven clients connect at once over an almost empty link. Watch what each addition does for them.

![Clients cross a link into a queue of three places. Change the addition between a wider link, faster accepting and a longer queue.](lab:rush)

A longer queue absorbs a short burst. It only delays trouble when clients keep arriving faster than they are accepted. Bandwidth changes neither.

## Other limits

**Readiness notices** let a program watch many idle sockets cheaply, but its own work and blocking calls remain.

Small writes can meet delayed acknowledgements and small-packet holding, which causes regular short waits. Many short outgoing connections use up address and port pairs, which stay reserved a while after closing. A **connection pool** reuses them.

Many requests on one ordered stream share its loss: a lost packet holds up all of them. Transports with independent streams reduce that, though not congestion or every delay.
