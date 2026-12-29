# Unknown outcomes

**A timeout tells you that no answer came, not that nothing happened.** The work may be done, not started, or still going on. Find out which before you repair anything.

![A caller, a service and its ledger, joined by a request road and a reply road. Change where the message is lost and how the caller recovers, then run.](lab:flow)

## Four stories, one silence

A **timeout** is the moment you stop waiting. From your side these look the same:

- the request was lost on the way
- the other side crashed before doing the work
- it did the work, and the reply was lost
- it is still working

Only the first two mean nothing happened. A longer timeout gives slow replies more time, but a lost reply never arrives.

## Find out, then act

Giving up does not stop the other side. So do not report failure, and do not undo yet.

Ask the system that does the work, using a reference you chose before sending: "what happened to order 82?" Then act on the answer.

"I have no record" can be early: your request may still be on its way, or still running. Ask again later, or repeat in a way that cannot act twice.

Some mismatches slip through. **Reconciliation**, comparing both sides' records on a schedule, finds them afterwards.

## In Temporal

When an **activity** (a step doing outside work) times out, Temporal counts that attempt as failed, but the code on the worker is not stopped. It can keep running, and a result it reports after the timeout is discarded.
