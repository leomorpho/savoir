# Stale reads

**A change can be saved and confirmed while some copies of the data still lack it. Decide which reads must be fresh, and send those where the change already is.**

![A leader, a lagging follower whose copy is still on the way, and a caught-up follower. Change which one the reader asks and the freshness rule, then watch which version comes back.](lab:flow)

## Why copies lag

Often one server, the **leader**, takes all changes, and other copies, **followers**, receive them afterwards. Followers share the reading. The delay is called **lag**. It is usually tiny, grows under load, and exists even when nothing is broken. A read from a follower that is behind is a **stale read**.

## What people notice

- You change something, reload, and see the old value.
- You see a new comment, reload, and it is gone, because the second copy is further behind.

## Remedies, only where needed

- **Your own changes:** for a while after writing, read from the leader. Or note how far the leader had got, and use only a follower that has reached that point.
- **Never going back:** keep each user on the same copy.
- **Decisions** that lead to a change, such as "is this name free?": ask the leader, and let it enforce the rule.

Sending every read to the leader also works, but then the followers no longer share the load.

## In Temporal

The searchable list of workflows, called **Visibility**, is updated after the fact. A search just after a change can return the old state.
