# Small views can retain big storage

**A view can keep its whole backing allocation alive. Reducing its visible length does not necessarily reduce retained memory.**

## A small handle, a large owner

A cache keeps a short field cut from a large input buffer. The cache entry looks tiny, but its reference still reaches the original allocation. A collector follows reachability, not how many bytes the application intends to use.

If the short field must live much longer than the input, copy it into independent storage. Copying has a cost; the benefit is releasing the larger allocation once no other references remain.

A cache keeps a two-cell field from a sixteen-cell input buffer. Then the request ends and the collector runs.

![Choose a plain subslice, a subslice with its capacity cut, or a copy. Memory is drawn cell by cell with the cache slice pointer, length and capacity. Watch which cells are freed.](lab:run)

What the pointer lands in stays, however small the length is.

## Reuse is not ownership

An object pool can reduce allocation churn, but it must not become the only place an application stores required state. Items may disappear. Conversely, returning a huge buffer to an application-managed cache can retain it for a long time. Bound retained sizes and avoid sharing pooled mutable storage after it has been returned.

## In Go

A subslice retains its backing array. Merely limiting the slice's capacity still leaves that array reachable; copying is what gives the small result its own storage.

`sync.Pool` is for disposable temporary objects. It may drop items without notice, so `Get` must tolerate needing a new object. A heap profile reflects collected allocation statistics, so compare profiles with their collection timing in mind.
