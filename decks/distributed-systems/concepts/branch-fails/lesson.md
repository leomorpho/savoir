# When one branch fails

**One failed branch does not decide the fate of the others. You must choose what to keep and what to stop.** Parallel work does not stop by itself.

## Two policies

**Fail fast**: as soon as one branch fails, ask the others to stop. Right when the result is useless without all of them, such as booking both legs of one journey.

**Carry on**: let the others finish and collect every outcome. Right when each result has value alone, such as sending a thousand separate letters.

## The trap

Code that waits for many branches often raises an error at the first failure. That ends the **waiting**, not the work. Unless something cancels them, the other branches keep running, changing data and costing money, while their results are ignored.

## Keep what succeeded

Record each branch's outcome: succeeded, failed or **unknown**. Retry only what failed, find out about the unknown ones, and reuse the rest, as long as it is still valid.

A step that could not run because an earlier one failed is **blocked**, not failed. Mark it so the real cause stands out.

![Four branches at their desks and what each has sent. Change the policy and the recovery settings, then run.](lab:trace)

## In Temporal

A **child workflow** is a run started by another. When its parent closes, the default **Parent Close Policy** is to terminate it. It can instead be left running, or asked to cancel.
