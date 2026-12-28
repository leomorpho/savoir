# Split brain

**A node that cannot reach the others cannot tell whether they are down or only cut off. So only a group with a majority may decide.** A **node** is one machine in a group that works together.

## The danger

The network breaks between two halves. Each half hears nothing from the other, assumes it died and carries on. Now two **leaders** (the node in charge of changes) accept different changes to the same data. This is **split brain**.

## Why a majority

A **majority** is more than half of **all** the members, including those you cannot hear. Two majorities of one group always share a node, so two halves can never both have one.

The smaller side must wait, even if its nodes are healthy. If neither side has more than half, nobody decides. That is why groups usually have an odd number of nodes: a fourth node raises the majority to three, yet the group still survives only one failure.

## The old leader

A leader that is cut off may not know it has been replaced. It cannot get new changes confirmed, because that takes a majority. But if it answers reads from its own copy, the answers can be out of date.
