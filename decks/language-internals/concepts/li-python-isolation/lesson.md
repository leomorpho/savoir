# Parallelism is not shared safety

**Parallel execution and safe shared state are separate properties. Removing a global lock adds opportunities to interleave; it does not turn a check followed by a change into one operation.**

## Choose the boundary

Threads share a process and ordinary objects. Separate interpreters have separate interpreter state and module instances. Separate processes have separate address spaces. More isolation makes accidental sharing harder, but passing data needs an explicit supported mechanism.

For a check-then-insert operation, protect the entire decision and mutation. Even if each individual dictionary operation is safe against corruption, two workers can both observe a missing key before either inserts it.

## In Python

An optional free-threaded CPython build allows Python threads to execute in parallel without the usual GIL. Internal protection of containers is not a guarantee of atomic application-level transactions. Use locks or ownership for compound invariants.

Subinterpreters isolate modules and much runtime state; they do not automatically share arbitrary mutable Python objects. Choose serialization, supported queues or explicitly shareable buffers according to the API.

Process workers also need a deliberate start method. Forking a multithreaded parent can inherit locks whose owning thread no longer exists in the child. A fork server avoids copying that application's current multithreaded state; it does not remove the need to transfer work and results.
