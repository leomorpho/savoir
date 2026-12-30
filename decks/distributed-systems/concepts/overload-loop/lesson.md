# Overload that feeds itself

**A system can stay overloaded after the thing that overloaded it is gone.** A **spike**, a short burst of requests, starts a loop that makes its own load.

## The loop

Requests slow down. Callers give up and try again. The server still works on the abandoned requests, and now on the retries too. More requests miss their time limit, so there are more retries.

The server is fully busy, yet almost none of its answers are used. The useful part of its output is called **goodput**.

The server handles 3 requests per step. Normally 2 arrive.

![The line has no limit and the server keeps old requests. Change Callers to see whether retries keep the server stuck after the spike.](lab:loop)

An emptied **cache** (a store of ready answers) can send so much work to the database that it cannot fill the cache again.

## Getting out

To break the loop, bring the load well **below** what the server can do:

- stop or limit retries
- **shed load**: refuse some requests at once, so the rest finish in time
- throw away queued requests whose callers have given up

![Callers retry and the server keeps old requests. Try Line limit at 9 or 3. Watch for a limit that keeps answers coming without refusing the small bunch before the spike.](lab:escape)

Then let traffic back gradually.

## In Temporal

By default the wait between retries of an **activity** (a step doing outside work) doubles up to a maximum of 100 seconds. Task queues also support server-side throttling, a limit on how fast tasks are handed out.
