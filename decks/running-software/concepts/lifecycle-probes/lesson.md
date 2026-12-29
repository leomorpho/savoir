# Ready, alive and draining differ

**Readiness controls traffic; liveness controls restart; draining controls departure.** Mixing these decisions turns ordinary startup and shutdown into failures.

## How it works

A process may be alive while loading state and unable to serve yet. Keep it out of traffic until it is ready. A transient shared dependency outage is often a poor reason to restart every process: restarting adds work without repairing the dependency.

On shutdown, stop admitting new work, withdraw from discovery, and let in-flight work finish within the termination deadline. Discovery and load balancers may take time to stop sending new requests. Budget for that propagation as well as request completion. Work beyond the deadline can be killed, so handlers must be safe under interruption.

## What to check

Service discovery supplies current endpoints as instances change; it does not guarantee that a cached endpoint is still healthy. During replacement, start enough new ready capacity before removing old capacity if full serving capacity must remain available.
