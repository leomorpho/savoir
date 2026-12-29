# Choose an operational contract

**Choose compute by its execution and ownership contract.** More management shifts infrastructure work to a provider while imposing limits on runtime, placement, startup and control.

## How it works

Machines give broad control but leave patching, scheduling and fleet operation with the team. Containers package processes; an orchestrator adds scheduling and lifecycle management. Functions fit bounded, event-driven work particularly well, but persistent activity or specialized requirements may fit another model better.

Concurrency grows with both arrival rate and time spent per execution. Slow downstream work can therefore consume execution slots without using much CPU. Rare startup delays often appear in the latency tail while the median stays unchanged. Smaller packages shorten startup; keeping initialized capacity ready moves startup out of the immediate request path at a continuing cost.

## What to check

Interruptible capacity is suitable when work can resume, restart or be retried safely. Checkpoint useful progress and spread capacity sources to reduce correlated eviction. The advertised price discount excludes lost work and recovery overhead.
