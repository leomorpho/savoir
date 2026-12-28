# Distributed Systems

The Software subdeck for distributed systems.

How distributed systems fail, and what keeps them working. The deck teaches ideas, not products: a lesson can end by showing the idea in one real tool, such as Temporal.

This is the whole deck on one page: 32 concepts in 76 steps. It stays short: a new idea has to earn its place, or replace one.

Each step becomes one Anki card with one new thing in it (see Steps in [STYLE.md](../../STYLE.md)). The five concepts in the deck today are still one card each.

The last column is the example a lesson can end with. The idea has to stand without it.

**Status:** ✅ hands-on · 🔧 in the deck, older format · blank: not written yet. **Next up:** Retry storms in steps, then Replay, The crash window, Changing code under running work, Waiting lines.

**Order:** the first step of every concept comes before the second step of any, and the groups take turns. You meet the whole field early, and come back to each idea when it has had time to settle. Within a group, concepts keep the order below.

## When calls fail

| # | Concept | The idea | Steps | In Temporal |
|---|---|---|---|---|
| 1 | ✅ Retry storms | Retries in several layers multiply. Retry in one. | 1. Retries in every layer multiply<br>2. Retry in one layer, with a limit<br>3. Spread retries out in time | Activity retries on top of client library retries |
| 2 | Errors that never heal | Trying again only helps if something can change. | 1. Which errors deserve a retry<br>2. One job that always fails can block the rest | Non-retryable errors |
| 3 | Unknown outcomes | A timeout does not tell you whether the work was done. | 1. One timeout, two possible stories<br>2. Find out before you repair | A timed-out activity may still be running |
| 4 | Idempotency keys | An ID makes a repeated request safe. | 1. Same ID, one effect<br>2. Save the ID together with the effect<br>3. Choose an ID that survives a restart | A key built from the run ID and the activity ID |
| 5 | The crash window | A crash between doing the work and recording it means doing it again. | 1. Done, but not recorded<br>2. Record first or act first: lose it or repeat it | Why an activity can run twice |
| 6 | Deadlines | Time limits have to shrink as a call goes deeper. | 1. One try and the whole job need separate limits<br>2. Pass on the time that is left | Limits per attempt and for all attempts |
| 7 | Heartbeats | Silence is the only sign of a dead worker, and a slow one is silent too. | 1. How long to wait before calling it dead<br>2. Alive, but not working<br>3. Continue from the last saved progress | Heartbeat timeouts, and resuming from the last one |
| 8 | 🔧 Bulkheads | Separate pools stop one failure from using up everything. | 1. One shared pool, one slow dependency<br>2. Split the pool without wasting it | Separate task queues and worker slots |
| 9 | Overload that feeds itself | A short spike can leave a system stuck after the spike is gone. | 1. The spike ends, the trouble stays<br>2. How to get out<br>3. Refuse some work early | A retry backlog after an outage |

## Work that survives crashes

| # | Concept | The idea | Steps | In Temporal |
|---|---|---|---|---|
| 10 | Replay | Record what happened, and any machine can rebuild the state. | 1. A new machine picks up the work<br>2. What the record must hold<br>3. What an outage loses, and what it only delays | Rebuilding a workflow from its event history |
| 11 | Decisions and effects | Code that is replayed must decide the same way every time. | 1. Same record, different decision<br>2. Find the hidden choice | Workflow code decides, activities act |
| 12 | Answers you cannot repeat | A model's answer is an outside result. Record it, never ask again. | 1. Ask again and you get something else<br>2. A half-received answer | Model calls as activities |
| 13 | Changing code under running work | Old runs still need the old decisions. | 1. The new code meets an old run<br>2. Keep both paths until the old runs finish<br>3. Keep runs on their version, or move them | Patching and worker versioning |
| 14 | Waiting without holding anything | A wait can be a saved record instead of a busy process. | 1. Three days of waiting, no worker<br>2. Wake up on a message or a deadline | Durable timers and signals |
| 15 | Histories that grow | Carry a summary forward and start a new record. | 1. Long records make recovery slow<br>2. What to carry over<br>3. Keep big things outside the record | Continue-As-New |
| 16 | Undoing with sagas | You cannot roll back an email. You can only compensate. | 1. Undo is a new action<br>2. Put the step you cannot undo in the right place | Compensations kept in workflow state |
| 17 | Running a graph | A step may start when everything it needs is finished, and it must be counted once. | 1. What can start now<br>2. A result that arrives twice<br>3. A graph that grows while it runs | Fan-out and fan-in in workflow code |
| 18 | When one branch fails | Decide what to keep and what to stop. | 1. Keep what worked<br>2. Stop the others, or let them finish | Parallel activities and child workflows |
| 19 | Stopping cleanly | Stopping is a request, and cleanup needs time. | 1. Ask, or kill<br>2. When cleanup gets interrupted<br>3. Take a worker away in the middle of its work | Cancel compared with terminate, and worker shutdown |
| 20 | Crash it on purpose | A system is only as safe as the crashes you have tried. | 1. Run new code on old records<br>2. Crash between every two steps<br>3. Repeat the exact failure | Replay tests against old histories |

## Who is right

| # | Concept | The idea | Steps | In Temporal |
|---|---|---|---|---|
| 21 | 🔧 Fencing tokens | Storage has to reject saves from an old lock holder. | 1. The old holder comes back<br>2. When storage cannot check | A late result from an old attempt |
| 22 | Leases | Ownership with an end time depends on clocks that disagree. | 1. The holder pauses, the time runs out<br>2. Two clocks, two answers<br>3. One owner for each run | How a history shard changes owner |
| 23 | Split brain | Only a majority can safely decide. | 1. Cut the network in two<br>2. What the old leader may still do |  |
| 24 | 🔧 Write skew | Two correct checks can break a rule together. | 1. Both checks pass, the rule breaks<br>2. Make the two collide |  |
| 25 | Saving in two places | Two systems cannot commit together. Save the intent first. | 1. One save works, the other does not<br>2. Save once, send later, maybe twice | Starting a workflow and saving a row |
| 26 | Stale reads | A copy can be behind what you just wrote. | 1. Where did my change go?<br>2. Choose which reads must be fresh | Search results that lag behind a workflow |

## Too much work

| # | Concept | The idea | Steps | In Temporal |
|---|---|---|---|---|
| 27 | Waiting lines | Waiting time explodes shortly before the workers are full. | 1. Almost full is already too full<br>2. Is it waiting, or is it working?<br>3. When more workers make it worse | Time from scheduled to started |
| 28 | Pull and backpressure | Workers that ask for work cannot be flooded. | 1. Push or pull<br>2. A full queue has to say no | Task queue polling and slots |
| 29 | Sharing a line fairly | One customer's burst, or a few long jobs, must not block everyone. | 1. One customer fills the line<br>2. Long jobs block short ones | Fairness, and separate queues for long activities |
| 30 | Shared rate limits | Many workers have to respect one limit together. | 1. Each worker is polite, together they are not<br>2. Wait without holding a slot | Limiting a task queue |
| 31 | 🔧 Cache stampedes | When a popular copy expires, one request should rebuild it. | 1. The popular copy expires<br>2. Serve the old copy while one rebuilds |  |
| 32 | Blocking the event loop | One slow step stops every task that shares the loop. | 1. One task stops them all<br>2. Find the step that blocks | A blocking call in an async activity |
