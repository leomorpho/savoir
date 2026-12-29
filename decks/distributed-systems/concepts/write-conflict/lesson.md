# Conflicting writes

Some systems accept writes in several places, say one in each region, and copy between them afterwards. **Two places can then change the same thing without seeing each other, and something must decide how to combine the changes.**

Such changes are called **concurrent**: neither was made knowing about the other.

## "Keep the latest"

Region A adds bread and region B adds eggs. Guess what the cart holds after they reconnect, then try it. Then put A's clock ahead.

![Interactive model: two cut-off regions edit one cart, then reconnect. You choose the edits, set either clock ahead and pick the merge rule.](lab:latest)

The other write was confirmed to someone, and it is silently thrown away. Clocks on different machines also disagree, so "latest" may not even be the later one.

## Other choices

- **Avoid it:** send all writes for one record to one place.
- **Keep both** and let the program or the user merge them.
- **Store changes that combine safely:** a set of added items, or one counter per place that are summed.

Merging item by item is not magic. Here both changed the milk. Try the three rules.

![Interactive model: the same two regions, where both change how much milk is in the cart. Item by item still has to ask. You can change the rule, the edits and the clocks.](lab:same)

## Deleting

Removing a row is not enough. A copy that missed the delete still has it, and syncing brings it back. Keep a marker saying "deleted", called a **tombstone**, until every copy has seen it.
