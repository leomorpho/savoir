# One request can hide a lot of work

**Design a remote operation around the work it causes, not just its request count.** A single flexible query can fan out into thousands of downstream calls.

## Shape the boundary

One remote call per displayed item adds round trips as the list grows. Batch related keys or fetch the needed relationships together. Parallel calls may reduce elapsed waiting, but still create load and failure opportunities.

A client-specific backend can assemble what one screen needs without forcing all clients into the same payload. Typed binary protocols suit some controlled service boundaries; broadly accessible resource APIs suit others. Choose from client capabilities and compatibility needs rather than fashion.

## Bound the work

Nested queries need limits on depth, result size and cost as well as per-client request rates. Field selection can save bytes while fragmenting caches into many response shapes. Cache keys must represent the full relevant query and caller context.

For work that takes minutes, acknowledge acceptance separately from completion and return a durable operation identifier. Clients can inspect its status or receive a callback. A transport proxy can supply encryption or retries; it cannot invent domain-specific duplicate handling.
