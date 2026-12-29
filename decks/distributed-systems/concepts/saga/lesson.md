# Undoing with sagas

**You cannot roll back what others have already seen. You can only do something new that makes up for it.**

![A customer, a flight, a hotel and the list of steps to undo. Change the repair and how the undo is delivered, then run.](lab:flow)

## Why there is no rollback

A database can cancel its own unfinished change, and nobody ever sees it. A trip booking is different: the flight, the hotel and the car belong to different services. Each step is final at once.

A **saga** is a chain of such steps, each with a **compensation**: a new action that counters it, such as a refund or a cancellation. If a later step fails, run the compensations for the earlier ones, usually newest first.

## Not the same as never happening

A refund leaves a charge and a refund on the statement. A sent email stays read; you can only send a correction. Others may have acted on the step in the meantime.

So put steps that cannot be countered **last**, when nothing else can fail. Where possible, mark early steps as "pending".

## Compensations fail too

Write down what needs countering as you go, so a crash does not forget it. Retry compensations until they succeed, and make them safe to repeat.

## In Temporal

The docs describe the saga pattern: compensations kept and run by **workflow** code, so they still run after a worker (the process running it) fails.
