# Overload that feeds itself

**A system can stay overloaded after the thing that overloaded it is gone.** A short spike starts a loop, and the loop then makes its own load.


![Requests arrive and wait before workers can serve them. Change the blue controls for arrivals, queue policy or workers, then run to compare waiting work, abandoned requests and useful completions over time.](lab:loop)

## The loop

Requests slow down. Callers give up and try again. The server still works on the abandoned requests, and now on the retries too. More requests miss their time limit, so there are more retries.

The server is fully busy, yet almost none of its answers are used. The useful part of its output is called **goodput**.

Other loops work the same way. An emptied **cache** (a store of ready answers) sends everything to the database, which is then too slow to fill the cache again.

## Getting out

Ending the spike is not enough. Break the loop, so that the load falls well **below** what the server can do:

- stop or limit retries
- **shed load**: refuse some requests at once, so the rest finish in time
- throw away queued requests whose callers have given up

Then let traffic back gradually.

Refusing early feels like failing. Accepting everything fails more people.

## In Temporal

By default the wait between retries of an **activity** (a step doing outside work) doubles up to a maximum of 100 seconds. Task queues also support server-side throttling, a limit on how fast tasks are handed out.
