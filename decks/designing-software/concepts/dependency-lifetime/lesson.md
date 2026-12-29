# A reference extends a lifetime

**An object retained by a long-lived owner lives as long as that reference does.** A lifetime label cannot stop a reference from being reused.

## The captured request

A handler created once at startup receives a database session intended for one request. Keeping that session in a field makes later requests share it. They may observe each other's transaction state, use a closed session or race on mutable data.

Match ownership to use. Create the handler within the request, pass the session to the operation, or provide a factory that creates and closes a session for each use. A factory helps only if the result is not stored and reused.

## Cleanup follows ownership

The component that owns the lifetime must close resources even when work fails. Do not close a resource while unfinished work can still use it. Thread safety is a separate question: a long-lived immutable configuration can be shared safely, while a request identity or mutable session generally cannot.

A service locator hides dependencies until code requests them. Explicit construction makes missing dependencies easier to see, but lifetime still depends on retained references.

Review the actual object graph and references, rather than trusting construction annotations.
