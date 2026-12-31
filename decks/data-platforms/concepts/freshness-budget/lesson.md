# How fresh must the result be?

**Choose how often to process data from the deadline for acting on it.** A daily job may be enough even when events arrive every second.

## One deadline, one batch

A batch processes a bounded set together. A manager picks the staff at dawn from yesterday's orders. Watch what each extra run changes for that choice.

![Change Runs between Nightly, Hourly and Live. A job puts its result on a desk, each run costs a coin, and a manager comes for it at dawn.](lab:staff)

One checked run before dawn is enough. More runs cost more, and a failed batch can simply run again on the same inputs.

## A continuous decision

Now a road is blocked and a driver is close to the last turn off. Watch when the warning can reach the driver.

![Change Runs between Nightly, Hourly and Live. A driver reaches the desk for a warning after only minutes.](lab:driver)

This needs a stream, which processes events as they arrive. It must keep partial results and recover after interruptions.

Some teams run a quick estimate and a later rebuild. If each path has its own refund rules, the two can disagree on identical inputs. Share the rule and compare both paths on recorded events.
