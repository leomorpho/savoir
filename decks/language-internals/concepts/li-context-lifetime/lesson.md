# Values and lifetime are separate

**Request metadata and cancellation lifetime are different decisions. Background work may need the same trace ID while needing its own bounded lifetime.**

## A snapshot is not a live link

If a task copies its parent's context when it starts, later changes in the parent do not automatically update the child's bindings. Set required metadata before creation or pass it explicitly.

Copying bindings does not deep-copy every value. A mutable object stored in a context can still be shared. Prefer immutable request metadata and avoid treating context as a shared-state synchronization tool.

A background job takes the trace ID and calls a server that never answers.

![Choose the job context: the request context, an independent one with no deadline, or one with its own deadline. Two timelines show the request and the job, before and after the client disconnects.](lab:run)

Copying the trace ID says nothing about where the job bar ends.

## Who owns the work?

Request-scoped work should end with the request. Work deliberately surviving a disconnect needs a different owner, a deadline, and a way to report failure. Dropping cancellation inheritance without adding a new bound can leak work.

## In Python and Go

`asyncio.create_task` normally copies the current `contextvars` context at creation. Each task subsequently has its own bindings.

A Go request context commonly carries both values and cancellation. Preserve only needed values when choosing an independent background lifetime. An `errgroup.WithContext` context ends when `Wait` returns, even on success; it is unsuitable for work started after the group is finished.
