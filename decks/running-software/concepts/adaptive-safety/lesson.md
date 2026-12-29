# Safety depends on feedback and margins

**Safety depends on interactions, feedback and operating margins as well as component correctness.** A controller can issue a locally valid action at the wrong time because its view of the process is stale or incomplete.

## How it works

Control-oriented analysis asks which actions become unsafe, under what conditions, and which feedback or constraints prevent them. Automation surprises often reveal a mismatch between the operator's mental model and the automation's actual mode or goals. Make mode, authority and limits observable.

Complex operations routinely contain degraded components and compensating human work. Repeated success despite a defect can make the defect feel normal without any explicit acceptance decision. Cost and workload pressures can gradually move practice toward a safety boundary. Defenses can also erode together rather than remain independent fixed layers.

## What to check

Robustness handles expected disturbances within a prepared envelope. Extensibility concerns adapting when that envelope is exceeded. Preserve response capacity, escalation paths and the ability to revise assumptions. Blameless reviews seek the conditions that made an action reasonable and the changes that improve the next decision.

Before injecting faults, define normal behavior and a falsifiable resilience hypothesis. A game day also practices coordination, authority and communication. In incidents, separate coordination from hands-on repair and updates; repeated manual work that grows with service size is a candidate for automation. Keep expertise available when automation hands control back.

Emergency decision authority should follow relevant expertise rather than rank alone.
