# Who runs your code

A **durable execution** system makes long runs of a program survive crashes. **The service keeps the record. Your own machines run the code. If none are running, nothing advances.**

![The service with its saved steps, and the place for your worker. Change workers and service, then run.](lab:flow)

## Two sides

The **service** keeps each run's record, its timers and a list of waiting work. It does not run your program.

**Workers** are processes that you run. They fetch waiting work, run your code, and report back what the code wants next, such as "start this step".

A report is only a proposal. It counts when the service has recorded it. The service then saves the record, the run's new state and the next piece of work in one go, so none can exist without the others.

## What follows

- Service up, no workers: work piles up and waits. Nothing recorded is lost. Timers still come due, but the code after them does not run.
- A worker crashes: only what the service had not recorded is lost. Another worker takes over and redoes that part.
- Service down: workers cannot record progress or get new work, so runs stall.

So watch your workers, not only the service. A healthy service says nothing about whether your code is running.

## In Temporal

Your **Workers**, which you host, poll **Task Queues** and execute your code, both **Workflow Tasks** and **Activity Tasks**. A Worker answers a Workflow Task with **Commands**, such as scheduling an Activity or a timer, which the service records as **Events**. The service updates its workflow state and creates the follow-up tasks in one atomic transaction.
