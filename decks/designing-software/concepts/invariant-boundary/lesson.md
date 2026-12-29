# Group what must stay true together

**Put data in one consistency boundary when a rule must hold across it at every committed change.** A relationship alone is not enough.

## Find the invariant

An invariant is a condition every valid state must satisfy. If an order's line totals must never exceed its approved amount, changes to that total need coordinated validation. An aggregate is a group of domain objects changed through one root to preserve such rules.

Expose operations that preserve the rule, rather than independent setters that let every caller bypass it. Keep the boundary as small as the real invariant permits. One version on a huge aggregate makes unrelated edits conflict and increases contention.

## Rules that can catch up

If a rule may converge later, separate aggregates can exchange events and update in separate transactions. Publishing must survive a crash after commit, for example through a durable outbox; consumers must handle repeats. Name the temporary inconsistency and recovery behaviour.

Do not use eventual consistency for a rule that must hold immediately. Conversely, do not lock a whole company record merely because every task belongs to that company.
