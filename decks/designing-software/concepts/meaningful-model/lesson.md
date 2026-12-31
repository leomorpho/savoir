# Passing can mean the case never happened

**A green check means something only if the case it is about can happen and the model matches the system.**

## Test the test

The rule is “never two leaders”. Node A leads, and nothing makes it step down. Watch whether node B can ever be promoted.

![Choose whether the model allows node B to be promoted, and watch the checker's light.](lab:rule)

A blocked promotion gives a green light without testing anything. This is a **vacuous pass**. Check that the triggering cases are reachable: promotion, failure, recovery, empty states and simultaneous operations. Keep assumptions about the outside world apart from what the system must guarantee.

An **inductive invariant** is a rule that holds at the start and that every permitted step preserves, from any state that satisfies it.

## Connect model and code

A **refinement mapping** says which abstract state each detailed state stands for. Every detailed step must be allowed by the abstract model, though an internal step may leave the abstract state unchanged.

**Trace validation** maps events recorded from the running code to model steps and checks whether that run is allowed. It covers only the runs and facts recorded. The model, the mapping and the code can each be wrong.
