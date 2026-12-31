# One request can hide a lot of work

**Design a remote operation around the work it causes, not the number of requests.** One request can start thousands of calls behind it.

## Shape the boundary

A screen asks its server once for six orders with their customers. Watch how many queries reach the database.

![A screen sends one request for six orders. Change how the server fetches their customers: one by one, all at once or in one batch.](lab:list)

One call per item adds round trips as the list grows. **Batching** collects the keys and asks once. Running calls in parallel shortens the wait but keeps the load and the chances to fail.

A backend made for one screen can put together what that screen needs. Typed binary protocols suit services you control, and resource APIs suit a broad public.

## Bound the work

Limit depth, result size and cost per query, as well as requests per client. Letting clients pick fields saves bytes but splits caches into many shapes. A cache key must cover the whole query and who asks.

For work that takes minutes, first answer that the job is accepted, with an ID to check its status. A proxy can encrypt and retry, but cannot know how your operation handles duplicates.
