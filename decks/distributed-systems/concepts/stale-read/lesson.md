# Stale reads

**A change can be saved and confirmed while some copies of the data still lack it. Decide which reads must be fresh, and send those where the change already is.**

## Why copies lag

Often one server, the **leader**, takes all changes, and other copies, **followers**, receive them afterwards. Followers share the reading. The delay is called **lag**. It is usually tiny, grows under load, and exists even when nothing is broken. A read from a follower that is behind is a **stale read**.

![All three copies are up. The reader accepts any version. Change Read from and see which copies return the change you just saved.](lab:flow)

## What people notice

- You change something, reload, and see the old value.
- You see a new comment, reload, and it is gone, because the second copy is further behind.

## Remedies, only where needed

- **Your own changes:** read from the leader for a while. Or tell a follower the version you saved, so it waits until it has that version or a newer one.
- **Never going back:** keep each user on the same copy.
- **Decisions** that lead to a change, such as "is this name free?": ask the leader, and let it enforce the rule.

Sending every read to the leader also works, but then the followers no longer share the load.

![The reader always asks the lagging follower. Use Check to see how asking for a minimum version can stop an old answer.](lab:check)

## In Temporal

The searchable list of workflows, called **Visibility**, is updated after the fact. A search just after a change can return the old state.
