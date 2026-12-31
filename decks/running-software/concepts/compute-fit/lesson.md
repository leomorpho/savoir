# Choose an operational contract

**Every kind of compute has a contract: who runs it, and what may stop it.** Managed or cheap does not mean without limits.

## How it works

A long job saves no progress. A **function** stops each run at a time limit. A **spot** machine is cheap, and the provider may take it back. Watch where the job ends up.

![Change Run on between a function, a spot machine and your own machine. A job of six pieces can be stopped on the way and has to start again.](lab:contract)

Saving progress lets a new run carry on. Without it, stopped work is done again, or never finishes.

## What to check

- **Machines** give control and leave patching and scheduling to you. **Containers** package processes, and an orchestrator schedules them. **Functions** suit short jobs started by events.
- Slow downstream calls make each request hold its slot longer, so more run at once even at the same arrival rate.
- Rare slow starts show in the slowest requests, not the typical one. Smaller packages start faster. Keeping capacity ready costs money all the time.
- Count lost work and recovery in the price of interruptible capacity.
