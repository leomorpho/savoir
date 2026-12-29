# Running Software

Twenty-eight concepts about operating software: networks, capacity, delivery, cost, observability, recovery, performance and fleets. Each text-only card has a short lesson and three rotating exercises. Questions test lasting ideas rather than product settings.

| Concept | Common mistake |
|---|---|
| [Address space is capacity](concepts/network-plan/lesson.md) | Spare compute guarantees that another workload can start. |
| [Reachability needs a complete path](concepts/network-paths/lesson.md) | A public address or an inbound rule alone makes a service reachable. |
| [Connections create dependencies](concepts/network-boundaries/lesson.md) | Connecting networks automatically provides every desired route without new risks. |
| [Balance the work, not the connection count](concepts/connection-routing/lesson.md) | Equal numbers of connections or requests mean equal backend load. |
| [Caches delay routing changes](concepts/name-and-edge/lesson.md) | Changing a name or edge setting instantly changes every client path. |
| [Choose an operational contract](concepts/compute-fit/lesson.md) | More managed compute is always cheaper and removes workload constraints. |
| [Scale ahead of the limiting queue](concepts/capacity-delay/lesson.md) | Autoscaling immediately supplies capacity and CPU is always its best signal. |
| [Ready, alive and draining differ](concepts/lifecycle-probes/lesson.md) | A running process should receive traffic until it exits. |
| [A rollout is a controlled experiment](concepts/release-safety/lesson.md) | A successful deploy command proves a release is safe. |
| [A bill follows its charging units](concepts/cost-units/lesson.md) | Low utilization or a lower unit price guarantees a lower total bill. |
| [Discounts require a stable baseline](concepts/commitments/lesson.md) | A discount is savings even when the purchased capacity goes unused. |
| [Cost needs a feedback loop](concepts/cost-ownership/lesson.md) | A monthly bill and a tagging report are sufficient cost control. |
| [Reliability begins at the user boundary](concepts/user-slo/lesson.md) | Healthy infrastructure or successful status codes prove a correct user experience. |
| [An error budget changes decisions](concepts/budget-action/lesson.md) | An error budget is just a report and short-window threshold alerts are enough. |
| [RED and USE answer different questions](concepts/red-use/lesson.md) | One set of host metrics is enough to explain user-visible service health. |
| [Keep evidence for questions not yet known](concepts/diagnostic-evidence/lesson.md) | Pre-aggregated dashboards can answer every future incident question. |
| [Redundancy needs independence](concepts/failure-domains/lesson.md) | More replicas automatically multiply reliability. |
| [Recovery is a tested service path](concepts/recovery-targets/lesson.md) | A recovery label or replica count determines recovery time and data loss. |
| [A copy is not a recovery guarantee](concepts/recovery-copies/lesson.md) | A synchronous replica or a successful snapshot proves recoverability. |
| [Bootstrap recovery without its failed dependencies](concepts/recovery-chain/lesson.md) | A documented restore command is runnable during the outage it addresses. |
| [Resource figures need semantics](concepts/performance-cpu-memory/lesson.md) | A headline CPU or memory number directly identifies the bottleneck. |
| [Completion is not durability](concepts/performance-io/lesson.md) | A completed write or direct I/O guarantees safely stored data. |
| [Connections consume queues and state](concepts/performance-network/lesson.md) | Spare bandwidth means a networked process has no networking limit. |
| [A profile shows what was sampled](concepts/profiling-evidence/lesson.md) | A flame graph or safe tracing hook explains all elapsed time. |
| [Rank causes without hiding catastrophe](concepts/safety-analysis/lesson.md) | A single risk score or more redundancy proves a system is safe. |
| [Safety depends on feedback and margins](concepts/adaptive-safety/lesson.md) | If each component meets its specification, the overall operation must be safe. |
| [Offline behavior is a contract](concepts/edge-autonomy/lesson.md) | A device may safely perform any previously authorized action while disconnected. |
| [Intent needs fresh confirmation](concepts/fleet-state/lesson.md) | A requested device change or authenticated device response proves healthy execution. |

Models can be added later without changing concept or exercise identities.
