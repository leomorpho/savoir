# Input work budgets

**Limit the resources produced by parsing, not just the bytes received.** A compact input can declare a huge allocation, expand into large output, or require deep recursion and expensive matching.

## The boundary

Check declared sizes against policy before allocating. Use bounded reads and track actual output. Apply separate limits to decompressed bytes, object counts, nesting depth and processing time. Validate arithmetic used for allocation sizes, and stop cleanly when a limit is exceeded.

## Apply it

Regular-expression correctness describes which text matches, not the cost of deciding. Prefer maintained engines with predictable resource guarantees for untrusted input. Otherwise choose unambiguous patterns, cap inputs, and use enforceable execution budgets. Compiling once saves setup work but does not bound matching work.

Per-request limits combine with total concurrency limits: many individually bounded requests can still exhaust the process. Enforce budgets at appropriate layers, release partial allocations on failure, and observe limit rejections without logging the sensitive input itself.
