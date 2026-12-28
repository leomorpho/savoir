# Systems Lab

How distributed systems fail, and what keeps them working. The deck teaches ideas, not products: a lesson can end by showing the idea in one real tool, such as Temporal.

This is the whole deck on one page. It stays short: a new idea has to earn its place, or replace one.

Each concept becomes one to three cards, from easier to harder (see Steps in [STYLE.md](../../STYLE.md)). The five in the deck today are still one card each.

The last column is the example a lesson can end with. The idea has to stand without it.

**Status:** ✅ hands-on · 🔧 in the deck, older format · blank: not written yet. **Next up:** 9, 4, 11, 23.

## When calls fail

| # | Concept | The idea | In Temporal |
|---|---|---|---|
| 1 | ✅ Retry storms | Retries in several layers multiply. Retry in one. | Activity retries on top of client library retries |
| 2 | Unknown outcomes | A timeout does not tell you whether the work was done. | A timed-out activity may still be running |
| 3 | Idempotency keys | An ID makes a repeated request safe. | A key built from the run ID and the activity ID |
| 4 | The crash window | A crash between doing the work and recording it means doing it again. | Why an activity can run twice |
| 5 | Deadlines | Time limits have to shrink as a call goes deeper. | Limits per attempt and for all attempts |
| 6 | Heartbeats | Silence is the only sign of a dead worker, and a slow one is silent too. | Heartbeat timeouts, and resuming from the last one |
| 7 | 🔧 Bulkheads | Separate pools stop one failure from using up everything. | Separate task queues and worker slots |
| 8 | Overload that feeds itself | A short spike can leave a system stuck after the spike is gone. | A retry backlog after an outage |

## Work that survives crashes

| # | Concept | The idea | In Temporal |
|---|---|---|---|
| 9 | Replay | Record what happened, and any machine can rebuild the state. | Rebuilding a workflow from its event history |
| 10 | Decisions and effects | Code that is replayed must decide the same way every time. | Workflow code decides, activities act |
| 11 | Changing code under running work | Old runs still need the old decisions. | Patching and worker versioning |
| 12 | Waiting without holding anything | A wait can be a saved record instead of a busy process. | Durable timers and signals |
| 13 | Histories that grow | Carry a summary forward and start a new record. | Continue-As-New |
| 14 | Undoing with sagas | You cannot roll back an email. You can only compensate. | Compensations kept in workflow state |
| 15 | Cancellation | Stopping is a request, and cleanup needs time. | Cancel compared with terminate |
| 16 | Half-finished fan-out | When some branches fail, keep what worked. | Parallel activities and child workflows |

## Who is right

| # | Concept | The idea | In Temporal |
|---|---|---|---|
| 17 | 🔧 Fencing tokens | Storage has to reject saves from an old lock holder. | A late result from an old attempt |
| 18 | Leases | Ownership with an end time depends on clocks that disagree. | How a history shard changes owner |
| 19 | Split brain | Only a majority can safely decide. | |
| 20 | 🔧 Write skew | Two correct checks can break a rule together. | |
| 21 | Saving in two places | Two systems cannot commit together. Save the intent first. | Starting a workflow and saving a row |
| 22 | Stale reads | A copy can be behind what you just wrote. | Search results that lag behind a workflow |

## Too much work

| # | Concept | The idea | In Temporal |
|---|---|---|---|
| 23 | Waiting lines | Waiting time explodes shortly before the workers are full. | Time from scheduled to started |
| 24 | Pull and backpressure | Workers that ask for work cannot be flooded. | Task queue polling and slots |
| 25 | Noisy neighbours | One customer's burst must not block the others. | Fairness in task queues |
| 26 | Shared rate limits | Many workers have to respect one limit together. | Limiting a task queue |
| 27 | Long jobs block short ones | Mixed sizes in one line hurt the small ones most. | Separate queues for long activities |
| 28 | 🔧 Cache stampedes | When a popular copy expires, one request should rebuild it. | |

## Inside the program

| # | Concept | The idea | In Temporal |
|---|---|---|---|
| 29 | Blocking the event loop | One slow step stops every task that shares the loop. | A blocking call in an async activity |
| 30 | Tasks that belong together | When one fails, someone has to stop the rest. | Task groups in workflow code |
| 31 | Shutting down cleanly | Stop taking work, finish or hand over, then exit. | Worker shutdown during a deploy |
| 32 | Answers you cannot repeat | A model's answer is an outside result. Record it, never ask again. | Model calls as activities |
