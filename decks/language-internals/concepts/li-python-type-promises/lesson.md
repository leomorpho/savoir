# A type check has a scope

**A type annotation is a contract for tools, not runtime validation. A runtime protocol check proves that member names exist, not how to call them.**

Watch whether the argument has a place to go after the check passes.

![Choose which method the object really has. isinstance reads only the name, then the call drops an argument onto the method.](lab:demo)

A passing `isinstance` did not promise a working call. Validate what matters at the boundary.

## Reads and writes

A list of managers can safely be read as employees. A writable list cannot be substituted that way: a receiver might append an employee who is not a manager. This is why mutable containers often need invariant type parameters, while read-only interfaces allow covariance.

A type predicate tells a checker how to narrow a union after a boolean test. The checker trusts that contract, so a misleading implementation makes later reasoning unsound.

## In Python

A `@runtime_checkable` Protocol checks structural presence, not method signatures. `TypeGuard[T]` narrows the positive branch. `TypeIs[T]` also narrows the negative branch, so returning false for some valid T values breaks it.

Prefer a read-only interface such as `Sequence` when callers only read.
