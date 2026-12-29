# A status is a set of allowed moves

**Model a lifecycle through allowed transitions and their rules.** A status label alone does not prevent an impossible history.

## Name the moves

An order may be open, paid or cancelled. Cancelling a paid order may require a refund rather than setting a field. Expose operations such as cancel or confirm payment that validate the current state and perform the required change together.

An enum and a transition table are often enough. State objects become useful when many operations behave differently in each state. They move repeated branching into state-specific behaviour, but add more objects and navigation. Use them when they simplify actual behaviour, not just because several states exist.

## Do not forget concurrency

Two callers can both see open and choose conflicting moves. Protect the transition with a version check, conditional write or transaction that validates the current state at commit. Retrying a failed transition must re-evaluate the state.

An externally visible operation can expose a meaningful action or sub-resource. It need not pretend that cancellation is an arbitrary field edit.
