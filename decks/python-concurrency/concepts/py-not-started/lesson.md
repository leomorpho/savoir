# Calling it does not start it

**Calling an async function runs none of it. It only builds a waiting piece of work, which runs when you await it or turn it into a task.**

![Two job lanes show waiting bars and completion blocks. Change whether calls are discarded, kept as coroutines or scheduled, and whether the caller waits. Compare overlapping waits with sequential waits and jobs whose bodies never start.](lab:trace)

## A recipe, not a meal

It looks like any other call, so it is easy to think the work is now under way. It is not. You get back a **coroutine**: the work, ready but not started.

    job = send_email()  # no send
    await job           # sends

Drop it without awaiting it and the body never runs. Python usually warns that it was "never awaited".

## One after the other

**await** means "run this, and give me the result before I go on". So two awaits in a row take turns, even if you built both coroutines first.

    await fetch_a()
    await fetch_b()  # after a

## To overlap them

A **task** is a coroutine handed to the event loop, the part of Python that switches between pieces of async work. It gets a turn as soon as your code pauses.

    a = create_task(fetch_a())
    b = create_task(fetch_b())
    await a
    await b

`asyncio.gather` and `asyncio.TaskGroup` (3.11 and later) make tasks for you. Overlap only helps when the work really pauses to wait.
