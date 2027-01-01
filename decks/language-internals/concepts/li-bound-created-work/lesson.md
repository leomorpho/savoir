# Bound the work you create

**Limit how much work exists, as well as how much runs. A semaphore inside each of a million tasks still leaves a million tasks in memory.**

## Two limits

An execution limit protects a scarce resource, such as database connections. An admission limit bounds tasks and queued inputs before they consume memory.

Six jobs arrive before any can finish. Watch how many tasks reach memory and how many get a connection.

![Give two connections to six jobs. Move the permit check from inside each task to before creation, or admit one job at a time. Count the tasks left waiting in memory.](lab:run)

A purple block is a task already created in memory. A job still waiting at the top is not a task yet.

A fixed worker set reading from a bounded queue can provide both. When the queue fills, the producer must wait: this is backpressure. It only works if the producer stops creating work while it waits.

Match concurrency to downstream capacity. Adding thousands of waiters to a small pool adds delay, not connections. Give resource acquisition a time budget so requests cannot wait there forever.

## A trap inside the limit

A worker holding a permit may call another operation that needs the same permit. If every permit holder does this, nobody can finish to release one. Decide where admission belongs and avoid acquiring the same limited resource twice along a dependency chain.

## In Python

Use a bounded `asyncio.Queue` with a fixed number of workers, or acquire admission before spawning a task. Release permits even when work fails or is cancelled.
