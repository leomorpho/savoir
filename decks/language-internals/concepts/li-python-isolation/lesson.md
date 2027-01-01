# Parallelism is not shared safety

**Threads that run in parallel are not automatically safe together. A check followed by a change stays two steps unless one lock covers both.**

Watch whether B checks before or after A stores.

![Choose whether a lock covers each call alone or the check and store together, and see whether one value replaces the other.](lab:demo)

Each call was safe on its own, yet the pair was not. Protect the whole decision.

## Choose the boundary

Threads share a process and ordinary objects. Separate interpreters have their own state and module instances. Separate processes have separate address spaces. More isolation makes accidental sharing harder, but passing data then needs an explicit mechanism.

## In Python

An optional free-threaded CPython build lets threads run in parallel without the usual GIL (global interpreter lock). Built-in containers protect their own structure, not your multi-step logic.

Subinterpreters do not automatically share mutable objects: use queues, serialization or shareable buffers. Forking a multithreaded parent copies locks whose owning thread does not exist in the child. A fork server avoids copying that state.
