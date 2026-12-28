# Conflicting writes

Some systems accept writes in several places, say one in each region, and copy between them afterwards. **Two places can then change the same thing without seeing each other, and something must decide how to combine the changes.**

Such changes are called **concurrent**: neither was made knowing about the other.

## "Keep the latest"

It is easy, and every copy ends up the same. But the other write was confirmed to someone, and it is silently thrown away. Clocks on different machines also disagree, so "latest" may not even be the later one.

## Other choices

- **Avoid it:** send all writes for one record to one place.
- **Keep both** and let the program or the user merge them.
- **Store changes that combine safely:** a set of added items, or one counter per place that are summed.

## Deleting

Removing a row is not enough. A copy that missed the delete still has it, and syncing brings it back. Keep a marker saying "deleted", called a **tombstone**, until every copy has seen it.
