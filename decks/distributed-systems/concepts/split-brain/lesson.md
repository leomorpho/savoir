# Split brain

**A node that cannot reach the others cannot tell whether they are down or only cut off. So only a group with a majority may decide.** A **node** is one machine in a group that works together.

## The danger

The cable between B and C is cut. Every node still runs, but each side hears nothing from the other. Start them, then change the rule and start again.

![Interactive model: five nodes joined by cables, cut between B and C. Each side counts whom it hears, picks a leader and saves or waits. You move the cut and change the rule.](lab:two)

Taking over on silence gives two **leaders** (the node in charge of changes) that accept different changes to the same data. This is **split brain**.

## Why a majority

A **majority** is more than half of **all** the members, including those you cannot hear. Two majorities of one group always share a node, so two halves can never both have one. The smaller side must wait, even if its nodes are healthy.

Here four nodes split into halves. Start them, then add a fifth node.

![Interactive model: four nodes split into two halves under the majority rule, so neither side saves. You can add a fifth node, move the cut or change the rule.](lab:halves)

That is why groups usually have an odd number of nodes: a fourth node raises the majority to three, yet the group still survives only one failure.

## The old leader

A leader that is cut off may not know it has been replaced. It cannot get new changes confirmed, because that takes a majority. But if it answers reads from its own copy, the answers can be out of date.
