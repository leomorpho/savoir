# A healthy server that fails

**A health check should fail a server for faults of its own, not for trouble that every server shares.** A **load balancer** spreads requests over servers and stops sending to those that fail the check.

## Too deep

A **deep** check also tries what the server depends on, such as the shared database. It sounds safer. The database is down here: guess which pages still load, then try it. Then change what the check asks.

![Interactive model: a door checks three servers that share a database, then sends visitors. The database is down. You change what the check asks and what is broken.](lab:deep)

**Every** server fails at once, even for pages that never needed the database. Removing a server only helps if another one is better.

## Too shallow

A **shallow** check asks only "is the process answering?". Server B is stuck. Send visitors and see who gets them.

![Interactive model: the same three servers with server B stuck and a check that only asks whether each is on. You change the check or what is broken.](lab:shallow)

A full disk or a broken setting can also pass. So the check should try what this server needs for its own work.

## The question to ask

Would moving this request to a different server help? If yes, the fault belongs in the check. If no, keep the server in, and let it return an error or a reduced answer. Watch shared dependencies with alerts.

## In Kubernetes

A failed **liveness probe** makes Kubernetes restart the container. A failed **readiness probe** stops Services sending traffic to the pod, without restarting it. Keep shared dependencies out of liveness probes: restarting your containers cannot repair a database.
