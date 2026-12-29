# A type check has a scope

**A type annotation is a contract for tools, not automatic runtime validation. Know whether a check proves member presence, value validity or a type relationship.**

## Different kinds of evidence

A structural interface describes the members an object should provide. A runtime presence check may confirm names exist without verifying argument types or return types. Validate untrusted values at the boundary rather than treating an annotation as enforcement.

A type predicate tells a checker how to narrow a union after a boolean test. The checker trusts the predicate's contract; a misleading implementation can make subsequent reasoning unsound.

## Reads and writes

A container of managers can safely be read as employees. A writable container cannot generally be substituted that way: a receiver might append an employee who is not a manager. This is why mutable containers often need invariant type parameters, while read-only interfaces allow covariance.

## In Python

A `@runtime_checkable` Protocol checks structural presence, not complete method signatures. `TypeGuard[T]` narrows the positive branch. `TypeIs[T]` also narrows the negative branch and requires a compatible narrowed type. A TypeIs predicate must classify the type faithfully; returning false for some valid T values breaks the negative inference.

Prefer a read-only interface such as `Sequence` when callers only need to read; it communicates a weaker and more reusable requirement than `list`.
