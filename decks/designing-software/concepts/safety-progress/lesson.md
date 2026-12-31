# Nothing bad is only half a promise

**Correctness needs both safety and progress.** Preventing a bad outcome does not prove that useful work ever finishes.

Two lines share one desk. They always have someone waiting. Watch the people at the front of each line.

![Change who goes next. One person at a time reaches the desk, but a line can wait forever if the other always goes first.](lab:desk)

Three turns alone cannot prove an endless wait. The rule can. As long as both lines stay full, a fixed priority makes the same choice every time.

## Separate the promises

Safety says something bad never happens, such as two owners holding the same exclusive resource. A finite execution reaching that state is a counterexample. Liveness says something good eventually happens, such as every accepted request completing. Any finite wait might still end later, so a finite recording alone cannot prove an unbounded liveness failure.

A program can preserve every result condition by looping forever. Partial correctness says that if it terminates, the result is right. Total correctness also requires termination under the stated precondition.

In a finite-state model, an endless progress failure can be represented by a reachable repeating cycle. That differs from merely observing a long finite wait.

## Name the assumptions

Progress can depend on scheduling and failures. Weak fairness requires an action that stays enabled to eventually run; strong fairness also covers an action enabled repeatedly but interrupted in between. Neither assumption repairs a genuinely impossible action.

“Healthy again and again” allows endless failures between recoveries. “Eventually always healthy” promises lasting stability after some point. Choose the temporal promise the user actually needs, and state the conditions under which it can hold.
