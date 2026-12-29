# Choosing a leader

A write counts as confirmed once a majority stores it. **A new leader must have every confirmed write, so a voter refuses a candidate that knows less than it does.**

The **leader** is the one member that takes the group's writes. When it dies, another is elected.

![Five servers with their logs; three hold the confirmed write in gold. Change who stands for leader and how voters decide, then watch the votes and whose log wins.](lab:flow)

## The election

A member that hears nothing from the leader for a while starts a new numbered round and asks for votes. Each member votes at most once per round. A majority wins.

## Why votes are not enough alone

Suppose a member was offline and missed confirmed writes. If anyone could win by collecting votes, it could lead and overwrite them.

So each voter compares. If the candidate's record of writes is behind the voter's own, the answer is no. A confirmed write sits on a majority, and any winning majority includes at least one of those members, who refuses a candidate without it.

## Split votes

Two candidates can share the votes so that neither wins. Members therefore wait a **random** time before standing, which makes a repeat unlikely.
