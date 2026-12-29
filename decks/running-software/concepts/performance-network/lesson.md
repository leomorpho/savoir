# Connections consume queues and state

**Network capacity includes connection state and application queues, not just bytes per second.** Trace the stage where work stops progressing.

## How it works

A listener has a queue for established connections waiting for the application to accept them. If acceptance falls behind, that queue can fill although the link is idle. Readiness notification helps handle many mostly idle sockets without repeatedly scanning each descriptor. It does not remove application work or all blocking operations.

Small request writes can interact with delayed acknowledgements and small-packet suppression, producing avoidable waits. Check packet and socket behavior before attributing periodic latency to compute. Frequent short-lived outbound connections also consume local address-port combinations, including time spent waiting before safe reuse. Connection pooling can reduce that churn.

## What to check

Multiplexing requests over one ordered transport stream avoids many connections but still couples them to loss on that stream. A transport with independently delivered streams can reduce that cross-stream blocking. No protocol change makes congestion, application ordering or every packet-loss delay disappear.
