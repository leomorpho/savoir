# Python and Go Internals

Practical runtime and language behavior for readers who already write Python or Go. Each card isolates a mistaken assumption that causes a service bug, a memory surprise or an incorrect type contract.

The existing [Python Concurrency](../python-concurrency) deck teaches coroutine creation, task ownership, gather versus TaskGroup, cancellation propagation, thread timeouts, thread/process choice and async races. This deck builds on those ideas rather than repeating their cards.

**Status:** 16 concepts in `text/1`, one card each, with three ordinary exercises per card. Model plans are recorded for later work; every current exercise works as plain text.

| Concept | Common mistake |
|---|---|
| [Await can keep running](concepts/li-real-pause/lesson.md) | Every await gives the event loop a turn. |
| [Bound the work you create](concepts/li-bound-created-work/lesson.md) | A semaphore inside every task bounds memory as well as concurrency. |
| [Cancellation has a boundary](concepts/li-cancel-boundary/lesson.md) | Shielding or finally makes cleanup immune to cancellation. |
| [Values and lifetime are separate](concepts/li-context-lifetime/lesson.md) | Passing request context gives background work the right lifetime automatically. |
| [A quiet loop can still serve slowly](concepts/li-loop-evidence/lesson.md) | Slow async requests always mean the loop is blocked. |
| [Publishing data needs an order](concepts/li-go-publication/lesson.md) | A small atomic-looking field is safe to share without synchronization. |
| [Every worker needs an exit](concepts/li-go-worker-exit/lesson.md) | A caller timing out automatically stops the goroutine it started. |
| [A memory limit is a tradeoff](concepts/li-go-gc-budget/lesson.md) | A garbage-collector memory limit is a hard cap on resident memory. |
| [Small views can retain big storage](concepts/li-go-retained-array/lesson.md) | A tiny slice owns only the bytes visible through it. |
| [Goroutines are not free capacity](concepts/li-go-runtime-capacity/lesson.md) | Many goroutines mean unlimited parallel execution and no OS-thread cost. |
| [An attribute has a lookup rule](concepts/li-python-lookup/lesson.md) | The instance dictionary always wins over the class. |
| [Super follows an order](concepts/li-python-cooperative-bases/lesson.md) | super always calls the method in the textual parent class. |
| [Unreachable is not returned](concepts/li-python-memory/lesson.md) | Deleting a Python name immediately returns its memory to the operating system. |
| [Parallelism is not shared safety](concepts/li-python-isolation/lesson.md) | Removing the GIL makes compound shared operations safe. |
| [A type check has a scope](concepts/li-python-type-promises/lesson.md) | A runtime protocol match proves method signatures and all annotated behavior. |
| [Keeping structure changes when work happens](concepts/li-deferred-meaning/lesson.md) | Deferred interpretation means all expressions run later and safety happens automatically. |

## Reading order

Async Runtime moves from actual suspension to admission, cancellation scope, context and diagnosis. Go Runtime covers publication, worker ownership, collector tradeoffs, retained storage and execution capacity. Python Objects and Types covers lookup, cooperative inheritance, memory lifetimes, isolation, type contracts and deferred interpretation.

## Scope

The emphasis is behavior that changes a design decision. Exact collector layouts, compiler specialization strategies, version-number recall and hook trivia without a distinct failure case are omitted. These omissions are deliberate rather than claims of coverage.

## References

Facts were checked against the languages' own documentation:

- [Python asyncio tasks](https://docs.python.org/3.14/library/asyncio-task.html)
- [Python data model](https://docs.python.org/3.14/reference/datamodel.html)
- [Python typing](https://docs.python.org/3.14/library/typing.html)
- [Python 3.14 changes](https://docs.python.org/3.14/whatsnew/3.14.html)
- [Go memory model](https://go.dev/ref/mem)
- [Go garbage collector guide](https://go.dev/doc/gc-guide)
- [Go runtime](https://pkg.go.dev/runtime)
- [Go synchronization](https://pkg.go.dev/sync)
- [Go HTTP package](https://pkg.go.dev/net/http)
