# Python

An optional subdeck of [Distributed Systems](../distributed-systems): `Software::Distributed Systems::8 Python`.

What surprises people when a Python service does many things at once. In most decks the technology is only the example. Here Python is the subject, so the lessons and questions use its names. It builds on Blocking the event loop, When one branch fails and Stopping cleanly.

Not a Python programmer? Suspend this subdeck in Anki. No other card depends on it.

This is the whole deck on one page: 7 concepts, one card each.

**Status:** ✅ all 7 cards are hands-on. Every exercise also works as plain text.

| # | Concept | The idea | The common mistake |
|---|---|---|---|
| 1 | ✅ Calling it does not start it | An async function runs only when awaited or made into a task. | Calling it starts it in the background. |
| 2 | ✅ The task nobody holds | A task without a reference can disappear, and its error with it. | A background task will finish, and I would hear about a failure. |
| 3 | ✅ The first error, and the others | `gather` stops waiting. A task group also stops the work. | When `gather` raises, everything it started has stopped. |
| 4 | ✅ Catching the stop signal | Cancellation is an exception that has to pass through. | Catch everything, to be safe. |
| 5 | ✅ The thread that will not stop | A timeout stops the waiting, not the thread. | After the timeout, the work was stopped. |
| 6 | ✅ Threads for waiting, processes for computing | Threads take turns running Python code. Processes do not, but copying data costs. | More threads make a heavy computation faster. |
| 7 | ✅ One thread, still a race | At every `await`, others may change shared data. | One thread means no race conditions. |
