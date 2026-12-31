# A status is a set of allowed moves

**Change a status only through allowed moves, checked against the stored value as it is written.** A status field alone prevents nothing.

## Name the moves

An order is open, paid or cancelled. Cancelling a paid order needs a refund, not just a new word in a field. So offer operations such as cancel or confirm payment, which test the current state and do the required work.

## Two callers at once

Two callers can both read open and choose different moves. Watch where the order and the money end up.

![One person pays an open order while another cancels it. Change how the status is written.](lab:order)

Testing the value you read earlier is not enough. The test and the write must be one step: a conditional write, a version check or a transaction. A caller who was refused reads again and decides again.

## How to build it

An **enum** (a fixed list of values) with a table of allowed moves is often enough. **State objects** help when many operations behave differently in each state, at the price of more classes to follow.

An API can offer the move itself, such as a cancellation, instead of letting callers edit the status field.
