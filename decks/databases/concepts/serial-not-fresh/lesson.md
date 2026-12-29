# In order is not up to date

**The strictest isolation promises that transactions behave as if run one at a time, not that you see the latest data.** Freshness is a second, separate promise.

## Some order, not the real one

**Serializable** means the result is the same as if the transactions had run one after another in some order. It need not be the order the clock saw.

So a database may place your read **before** a write that had already finished when you began. You get old data, and the promise holds: in that order, the write had not happened yet. This can happen when reads are served from an older but consistent copy.

## The other promise

**Linearizable** means that once a write has finished, every read that starts later sees it. It is usually stated for single items.

The two answer different questions:

- Serializable: can the results be explained by taking turns?
- Linearizable: is the answer current?

A system can have either, both or neither. Both together is called **strict serializable**.

## What to do

Check what your database says about real time, not only the name of its level. If one read must be current, such as "is this card still blocked?", send it where the latest writes are known to be, or wait for the copy to catch up.

![A finished transfer moved money from A to B on the server; a lagging copy still holds the old balances. A reader brings a report from one of them. Change the source and snapshot, comparing an old whole view, a mixed view and a current view.](lab:main)

## In PostgreSQL

A **hot standby** is a copy that answers reads and may be behind the main server. It does not offer the Serializable level at all, so Serializable on the main server says nothing about reads sent to a standby. Setting `synchronous_commit` to `remote_apply` makes a commit wait until the synchronous standbys show it.
