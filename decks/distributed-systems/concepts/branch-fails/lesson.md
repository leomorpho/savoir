# When one branch fails

**One failed branch does not decide the fate of the others. You must choose what to keep and what to stop.** Parallel work does not stop by itself.

## Two policies

**Fail fast**: as soon as one branch fails, ask the others to stop. Right when the result is useless without all of them, such as booking both legs of one journey.

**Carry on**: let the others finish and collect every outcome. Right when each result has value alone, such as sending a thousand separate letters.

## The trap

A wait that raises an error can end while other branches keep working and their results go unread. If one booking fails and the trip is off, what happens to the booking still running?

![Change When one fails for a trip that needs all four bookings. Finished work is reused, and the branch with no reply looks up its booking.](lab:trace)

## Keep what succeeded

Record each branch's outcome: succeeded, failed or **unknown**. Retry only what failed, find out about the unknown ones, and reuse the rest, as long as it is still valid.

A step that could not run because an earlier one failed is **blocked**, not failed. Mark it so the real cause stands out.

![For separate letters, the program collects all results and reuses finished work. Change No reply to see if one letter gets sent twice.](lab:reply)

## In Temporal

A **child workflow** is a run started by another. When its parent closes, the default **Parent Close Policy** is to terminate it. It can instead be left running, or asked to cancel.
