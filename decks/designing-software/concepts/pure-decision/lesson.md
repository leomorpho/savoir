# Separate deciding from doing

**Make decisions from explicit values, then perform their effects at the edge.** This makes the rule easier to test and the sources of change easier to see.

## A small core

A discount rule can accept an order, a pricing policy and the relevant time, then return the discount. It need not fetch the customer, read a clock or save the invoice itself. Immutable inputs prevent a caller from changing the facts halfway through the decision.

The shell loads facts, invokes the core and applies its result. It still needs tests for failed reads, stale facts, persistence and retries. A pure decision does not make the whole operation atomic or automatically safe to repeat.

## Boundaries must hide effects

Passing a database session or a callback that performs network work into the core brings effects back under another name. Pass the facts or return a description of the requested action instead.

Some errors can be removed by a better contract: an operation that safely ensures an item is absent need not fail merely because it was absent already. This is a semantic choice; silently swallowing a failed deletion would conceal a different result.
