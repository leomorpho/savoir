# Group what must stay true together

**Put data under one version check when a rule must hold across it after every save.** Being related is not enough.

## Find the invariant

An **invariant** is a rule that must always be true. Here, an order may hold at most 4 coins. A save is refused if the data its check covers has changed since it was read.

Watch whose saves pass when the check covers a line, an order or all orders.

![Three people each add a coin. Change what one version check covers: each line, one order or all orders.](lab:shop)

Too small, and two saves both pass while the total breaks the rule. Too large, and edits that have nothing to do with each other fail.

An **aggregate** is such a group: objects changed only through one main object, which keeps the rule. Offer operations that keep it, not separate setters that any caller can use to go around it.

## Rules that can catch up

If a rule may become true a little later, use separate transactions linked by events. Record the event together with the change (a **durable outbox**), so a crash cannot lose it, and make handling it twice safe.

A company owns many tasks. That alone is no reason to lock the company for each task edit.
