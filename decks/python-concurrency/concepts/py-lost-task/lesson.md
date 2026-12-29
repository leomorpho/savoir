# The task nobody holds

**Keep a reference to every task you start, and make sure something checks how it ended. A forgotten task can vanish halfway, and its error can go unheard.**

![A background lane can outlive the main lane. A separate owner lane shows how long a strong reference is retained and whether its error is read. Change ownership and completion policy to distinguish tracking in a live server from joining before a script exits.](lab:trace)

## Fire and forget

    create_task(save_log())

It seems fine: the loop will run it. But the event loop keeps only a **weak reference**, one that does not keep an object alive. If nothing else refers to the task, Python may clean it away before it finishes. This does not happen every time, so tests often pass.

## Errors with no listener

An error inside a task is stored in the task. It is raised where someone awaits it. If nobody does, your code carries on as if all were well. At best a log line, "Task exception was never retrieved", appears when the task is cleaned up.

## Hold it and listen

    running = set()
    t = create_task(save_log())
    running.add(t)
    t.add_done_callback(on_done)

Here `on_done` is your function: it removes the task from the set and logs its error, if any.

When the work should end before you go on, an `asyncio.TaskGroup` (3.11 and later) holds the tasks, waits for them and raises their errors.

Waiting also matters at the end: when the main coroutine of `asyncio.run` returns, unfinished tasks are cancelled.
