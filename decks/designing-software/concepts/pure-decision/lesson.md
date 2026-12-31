# Separate deciding from doing

**Make a decision from values passed in, then do its effects outside it.** A rule that fetches its own facts can change its answer between runs.

## A small core

A discount rule takes the order, the price list and the day that counts, and returns the price. It does not read a clock, load the customer or save the invoice. Code with no such effects is called **pure**.

Watch the price of one order when the rule runs again on another day.

![A discount rule runs twice for one order. Change where the rule gets its day: the clock, today passed in, or the order day.](lab:shop)

Passing a value is not enough on its own: it must be the fact the rule is about. A database session or a callback that calls the network is not such a value. It brings the effect back inside.

## The shell

The code around the core, the **shell**, loads the facts, calls the rule and applies the result. It still has to handle failed reads, stale facts and retries. A pure decision does not make a payment safe to repeat.

A better promise can remove an error. "Make sure this name is absent" may succeed when it was already absent. It must still fail when the name could not be removed.
