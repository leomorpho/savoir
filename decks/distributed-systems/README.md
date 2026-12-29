# Distributed Systems

The Software subdeck for distributed systems. It has an optional subdeck, [Python](../python-concurrency), for people who write these systems in Python.

How distributed systems fail, and what keeps them working. The deck teaches ideas, not products: a lesson can end by showing the idea in one real tool, such as Temporal.

This is the whole deck on one page: 58 concepts in 62 cards. It stays short: a new idea has to earn its place, or replace one.

Most concepts are one card, built around the mistake people usually make (see [STYLE.md](../../STYLE.md)). A few have a second card for a separate mistake.

The last column is the example a lesson can end with. The idea has to stand without it.

**Status:** ✅ hands-on · 📝 text only, its animation comes later · 🔧 in the deck, older format · blank: not written yet. **Next up:** animations, a few cards at a time.

**Order:** the first card of every concept comes before the second card of any, and the groups take turns. You meet the whole field early, and come back to each idea when it has had time to settle. Within a group, concepts keep the order below.

## When calls fail

| # | Concept | The idea | The common mistake | Cards | In Temporal |
|---|---|---|---|---|---|
| 1 | ✅ Retry storms | Retries in several layers multiply. Retry in one. | Three tries in three layers means nine calls. Or: waiting longer between tries is enough, even if everyone waits equally long. | 2: + Retries that arrive together | Activity retries on top of client library retries |
| 2 | 📝 Errors that never heal | Trying again only helps if something can change. | Every error deserves another try, and trying again never hurts. | 1 | Non-retryable errors |
| 3 | 📝 Unknown outcomes | A timeout does not tell you whether the work was done. | A timeout means it did not happen. | 1 | A timed-out activity may still be running |
| 4 | 📝 Idempotency keys | An ID makes a repeated request safe. | Checking for the ID first is enough, even if the ID and the effect are saved separately. | 2: + A new ID on every try protects nothing | A key built from the run ID and the activity ID |
| 5 | 📝 The crash window | A crash between doing the work and recording it means doing it again. | With enough care, a step runs exactly once. | 1 | Why an activity can run twice |
| 6 | 📝 Deadlines | Time limits have to shrink as a call goes deeper. | If every call has a time limit, the whole request has one too. | 1 | Limits per attempt and for all attempts |
| 7 | 📝 Heartbeats | Silence is the only sign of a dead worker, and a slow one is silent too. | No heartbeat means the worker is dead, so nobody else is doing the work. | 1 | Heartbeat timeouts, and resuming from the last one |
| 8 | 🔧 Bulkheads | Separate pools stop one failure from using up everything. | A slow dependency only hurts the requests that use it. | 1 | Separate task queues and worker slots |
| 9 | 📝 Overload that feeds itself | A short spike can leave a system stuck after the spike is gone. | When the spike is over, the system recovers by itself. | 1 | A retry backlog after an outage |

## Work that survives crashes

| # | Concept | The idea | The common mistake | Cards | In Temporal |
|---|---|---|---|---|---|
| 10 | 📝 Replay | Record what happened, and any machine can rebuild the state. | Replay does the work again. Or: it continues from a snapshot of memory. | 1 | Rebuilding a workflow from its event history |
| 11 | 📝 Decisions and effects | Code that is replayed must decide the same way every time. | Code without random numbers always decides the same way. | 1 | Workflow code decides, activities act |
| 12 | 📝 Answers you cannot repeat | A model's answer is an outside result. Record it, never ask again. | Asking the model again with the same prompt gives the same answer. | 1 | Model calls as activities |
| 13 | 📝 Changing code under running work | Old runs still need the old decisions. | New code only affects new runs. | 2: + When the old path can go | Patching and worker versioning |
| 14 | 📝 Waiting without holding anything | A wait can be a saved record instead of a busy process. | A job that waits three days needs a process that runs for three days. | 1 | Durable timers and signals |
| 15 | 📝 Histories that grow | Carry a summary forward and start a new record. | Starting a new record loses the state, or a longer record only costs storage. | 1 | Continue-As-New |
| 16 | 📝 Undoing with sagas | You cannot roll back an email. You can only compensate. | Compensating is the same as rolling back. | 1 | Compensations kept in workflow state |
| 17 | 📝 Running a graph | A step may start when everything it needs is finished, and it must be counted once. | When the last branch reports, everything is finished, even if one reported twice. | 1 | Fan-out and fan-in in workflow code |
| 18 | 📝 When one branch fails | Decide what to keep and what to stop. | One failed branch means the whole job failed, and the others stop by themselves. | 1 | Parallel activities and child workflows |
| 19 | 📝 Stopping cleanly | Stopping is a request, and cleanup needs time. | Cancelled means stopped. | 1 | Cancel compared with terminate, and worker shutdown |
| 20 | 📝 Crash it on purpose | A system is only as safe as the crashes you have tried. | The tests pass, so it survives a crash. | 1 | Replay tests against old histories |

## Who is right

| # | Concept | The idea | The common mistake | Cards | In Temporal |
|---|---|---|---|---|---|
| 21 | 🔧 Fencing tokens | Storage has to reject saves from an old lock holder. | Holding the lock means you are still the owner when you save. | 1 | A late result from an old attempt |
| 22 | 📝 Leases | Ownership with an end time depends on clocks that disagree. | The holder knows when its lease has run out. | 1 | How a history shard changes owner |
| 23 | 📝 Split brain | Only a majority can safely decide. | If a node cannot see the others, the others are down. | 1 |  |
| 24 | 🔧 Write skew | Two correct checks can break a rule together. | Each transaction checked the rule, so the rule holds. | 1 |  |
| 25 | 📝 Saving in two places | Two systems cannot commit together. Save the intent first. | Send the message right after saving, and both will happen. | 1 | Starting a workflow and saving a row |
| 26 | 📝 Stale reads | A copy can be behind what you just wrote. | Saved means everyone can read it. | 1 | Search results that lag behind a workflow |

## Too much work

| # | Concept | The idea | The common mistake | Cards | In Temporal |
|---|---|---|---|---|---|
| 27 | 📝 Waiting lines | Waiting time explodes shortly before the workers are full. | Workers that are 95% busy are well used. Or: a slow job always needs more workers. | 2: + When more workers make it worse | Time from scheduled to started |
| 28 | 📝 Pull and backpressure | Workers that ask for work cannot be flooded. | A longer queue makes the system more reliable. | 1 | Task queue polling and slots |
| 29 | 📝 Sharing a line fairly | One customer's burst, or a few long jobs, must not block everyone. | First come, first served is fair. | 1 | Fairness, and separate queues for long activities |
| 30 | 📝 Shared rate limits | Many workers have to respect one limit together. | If each worker stays under the limit, so do all of them together. | 1 | Limiting a task queue |
| 31 | 🔧 Cache stampedes | When a popular copy expires, one request should rebuild it. | A cache protects the database, also at the moment a popular copy expires. | 1 |  |
| 32 | 📝 Blocking the event loop | One slow step stops every task that shares the loop. | Async code never blocks. | 1 | A blocking call in an async activity |

## Many machines, one truth

| # | Concept | The idea | The common mistake | Cards | In Temporal |
|---|---|---|---|---|---|
| 33 | 📝 Splitting data | The key you split by decides which machine gets the load. | Hashing the key spreads the load, so there are no hot spots. | 1 |  |
| 34 | 📝 Adding a machine | Adding a machine should move a small share of the data, not almost all of it. | Key modulo the number of machines is fine, just change the number. | 1 | A fixed number of history shards |
| 35 | 📝 Copies and lost writes | A write is only as safe as the copies that had it when the leader died. | There are three copies, so a confirmed write cannot be lost. | 1 |  |
| 36 | 📝 Conflicting writes | If two places accept writes, somebody has to decide how to merge them. | The latest write wins, so nothing is lost. | 1 |  |
| 37 | 📝 Choosing a leader | A new leader must already have everything that was confirmed. | Any machine that gets a majority of votes can lead. | 1 |  |
| 38 | 📝 What happened first | Clocks on different machines cannot order events. Cause and effect can. | The event with the earlier timestamp happened first. | 1 |  |
| 39 | 📝 Order in a log | Messages keep their order only within one partition, and only if one consumer handles them in turn. | The broker keeps the order, so messages are handled in order. | 1 |  |
| 40 | 📝 Correct or available | When the network splits, a system must refuse some requests or give answers that may be wrong. | CAP means picking two of three. | 1 |  |
| 41 | 📝 The slowest call decides | A page that waits for many calls is as slow as the slowest one. | If 99% of calls are fast, 99% of pages are fast. | 1 |  |
| 42 | 📝 Copies that fail together | Spare copies only help if they do not share the thing that breaks. | Two copies make failure at the same time almost impossible. | 1 |  |
| 43 | 📝 Events or commands | An event says what happened. A command asks for something. Someone still has to own the whole process. | Events remove the dependencies between services. | 1 | A workflow owns the whole process |

## Easy to get wrong in practice

| # | Concept | The idea | The common mistake | Cards | In a real tool |
|---|---|---|---|---|---|
| 44 | 📝 Stop calling what is down | After repeated failures, refuse calls at once for a while, then test with a few. | Limiting retries is enough when a service is down. | 1 | Envoy: outlier detection |
| 45 | 📝 When the backup plan fails too | A backup plan helps only if it does not need the thing that broke, and its answer is safe. | Any fallback makes a system safer. | 1 |  |
| 46 | 📝 A healthy server that fails | A check that includes a shared dependency removes every server at once. | The more a health check tests, the safer. | 1 | Kubernetes: liveness and readiness probes |
| 47 | 📝 Reading enough copies | A read meets the latest confirmed write only if the copies read and the copies written share one. | A write went to most copies, so any copy can be read. | 1 | Cassandra: consistency levels |
| 48 | 📝 Slower means fuller | The slower each request is, the more are in progress at once. | The connections ran out, so traffic must have grown. | 1 | Temporal: worker slots held by slow activities |
| 49 | 📝 Queue or log | A queue hands a message out and deletes it. A log keeps it, and each reader has its own place. | Reading a message uses it up. | 1 | Kafka: retention and consumer offsets |
| 50 | 📝 The load test that waits | A test that waits for each answer sends less exactly when the system stalls. | Good numbers in a test show what users will feel. | 1 | k6: arrival-rate executors |
| 51 | 📝 Searching by something else | An index on another field makes either the search or the write touch many partitions. | An index makes any search on split data cheap. | 1 | DynamoDB: global and local secondary indexes |
| 52 | 📝 Everyone votes, then waits | After promising, a participant may not decide alone. All-or-nothing is paid for with waiting. | A participant that hears nothing can safely cancel. | 1 | PostgreSQL: prepared transactions |

## Time, order and trust

| # | Concept | The idea | The common mistake | Cards | In a real tool |
|---|---|---|---|---|---|
| 53 | 📝 How far to trust a clock | A clock gives a range, not a moment. | Clocks that agree to within milliseconds are good enough to order events. | 1 | Google Cloud Spanner: TrueTime and commit wait |
| 54 | 📝 Which change knew about which | Record what each writer had seen, to tell a replacement from a conflict. | The change with the higher number has seen the lower one. | 1 | Riak: causal context and siblings |
| 55 | 📝 The answer before the question | Copies that agree in the end can still show an effect before its cause. | Everybody sees things in the order they happened. | 1 | MongoDB: causally consistent sessions |
| 56 | 📝 Crashed or lying | A majority protects against silent machines, not against lying ones. | With three copies voting, one broken machine is always outvoted. | 1 |  |
| 57 | 📝 Ask others before calling it dead | One observer cannot tell a dead machine from its own bad link. | If I cannot reach it, it is down. | 1 | Consul: gossip and suspicion |
| 58 | 📝 Who runs your code | The service keeps the record and hands out work. Your workers run the code. | The engine runs my code, so while it is up, my work moves. | 1 | Temporal: commands, events and tasks |
