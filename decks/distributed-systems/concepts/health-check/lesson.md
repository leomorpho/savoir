# A healthy server that fails

**A health check should fail a server for faults of its own, not for trouble that every server shares.** A **load balancer** spreads requests over servers and stops sending to those that fail the check.

## Too deep

A **deep** check also tries what the server depends on, such as the shared database. The database is down. Which checks still let visitors reach help pages?

![The database is down. Change Probe and see which pages load. The help pages need no database.](lab:deep)

**Every** server fails at once, even for pages that never needed the database. Removing a server only helps if another one is better.

## Too shallow

A **shallow** check asks only whether the server answers. Server 2 is stuck. Which checks stop sending it visitors?

![Server 2 is stuck but still answers Ping. Change Probe and watch which servers the visitors are sent to.](lab:shallow)

A full disk or a broken setting can also pass. So the check should try what this server needs for its own work.

## The question to ask

Would moving this request to a different server help? If yes, the fault belongs in the check. If no, keep the server in, and let it return an error or a reduced answer. Watch shared dependencies with alerts.

## In Kubernetes

A failed **liveness probe** makes Kubernetes restart the container. A failed **readiness probe** stops Services sending traffic to the pod, without restarting it. Keep shared dependencies out of liveness probes: restarting your containers cannot repair a database.
