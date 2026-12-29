# Passing can mean the case never happened

**A check is meaningful only when the relevant situations are reachable and the model matches the system.** A green result can come from excluding the problem.

## Test the test

“If a node is promoted, it is the only leader” passes when promotion never occurs. This is a vacuous pass. Add reachability or coverage checks for the triggering situation. Over-tight constraints can also discard the failures you meant to examine; distinguish assumptions about the environment from conclusions the system must establish.

For an inductive invariant, check that it holds initially and that every permitted step preserves it from any state satisfying it.

Check more than the happy path: failures, recovery, empty states and simultaneous operations should be possible when they are possible in reality.

## Connect model and code

A refinement mapping explains detailed states in terms of abstract states. The detailed behaviour must remain allowed by the abstract specification; internal steps can leave the abstract state unchanged. Hiding visible wrong behaviour is not refinement.

Trace validation maps observed implementation events back to model steps and checks whether that run follows the specification. It helps expose mismatches, but covers only the runs and information recorded. A model, its mapping and the implementation can each contain errors.
