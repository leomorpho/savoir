# A healthy server that fails

**A health check should fail a server for faults of its own, not for trouble that every server shares.** A **load balancer** spreads requests over servers and stops sending to those that fail the check.

## Too shallow

A **shallow** check asks only "is the process answering?". A server with a full disk, a broken local setting or all its workers stuck can still say yes. It keeps receiving requests and failing them.

So the check should try what this server needs in order to do its own work.

## Too deep

A **deep** check also tries the things the server depends on, such as the shared database. It sounds more thorough. But if the database has a bad minute, **every** server fails the check at once. All of them are removed, including for requests that never needed the database. Removing a server only helps if another one is better.

## The question to ask

Would moving this request to a different server help? If yes, the fault belongs in the check. If no, keep the server in, and let it return an error or a reduced answer for the affected feature.

Watch shared dependencies too, but with alerts, not by removing servers.

## In Kubernetes

A failed **liveness probe** makes Kubernetes restart the container. A failed **readiness probe** stops Services sending traffic to the pod, without restarting it. Keep shared dependencies out of liveness probes: restarting your containers cannot repair a database.
