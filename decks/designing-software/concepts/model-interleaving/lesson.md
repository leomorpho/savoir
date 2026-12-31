# A checker sees only the steps you model

**A model can expose only the interleavings allowed by its action boundaries.** Making several implementation steps one atomic action can hide the bug you hoped to find.

Two workers each add one to a shared count. Watch where the orders fork.

![Choose whether another worker can slip between a read and a save. Each branch is one order, ending in the additions that survived.](lab:counter)

The split model forks inside an update, and four of six orders lose an addition. One action welds the update shut, so the search never sees them.

## Choose the revealing steps

If incrementing a counter is modelled as one indivisible read-and-write, two readers can never observe the same old value. Split read, compute and save when the implementation permits another actor between them. Include the crash and recovery points that can lose or duplicate work.

A small behaviour model can systematically explore rare schedules and return a concrete counterexample trace. Structural models instead explore combinations of objects and constraints. Choose the model from the question, and keep only details relevant to that question.

## Understand the bound

Exploration grows quickly with actors, values and scheduling choices. Bounding a search or limiting preemptions makes it practical and can find important bugs, but a clean bounded run is evidence only within that scope.

The trace is a reproducible explanation of a failure. Translate it into an implementation test when possible. A passing model does not prove that code uses the same atomicity or honours the same failure assumptions.
