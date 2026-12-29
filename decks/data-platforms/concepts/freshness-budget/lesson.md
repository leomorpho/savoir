# How fresh must the result be?

**Choose how often to process data from the deadline for acting on it.** A daily job may be enough even when events arrive every second.

## One deadline, one batch

A batch processes a bounded set together. For a statement due each morning, take the previous day’s sales, reconcile corrections and publish once. A failed batch can run again against the same inputs. Another design keeps one stream calculation and replays retained events through it to rebuild a result.

## A continuous decision

A warning that must reach a driver before the next turn needs a stream, which processes events as they arrive. It must keep track of partial results and recover after interruptions.

Some teams run both a quick estimate and a later rebuild. If each path implements its own refund rules, yesterday’s estimate can disagree with the final total even on identical inputs. Share the rule and compare both paths on recorded events.
