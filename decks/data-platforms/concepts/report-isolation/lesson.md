# When a report slows checkout

**A report can slow checkout even when it changes nothing.** A large scan competes with short transactions for memory, processor time and access to storage.

## Two shapes of work

A cashier looks up one order and takes payment. This is transactional work. A regional report scans millions of orders to find a trend. This is analytical work.

Here an analyst at a table stands for a long scan taking up that storage. A customer paid two minutes ago. Watch the queue and the coins.

![Change Plan between All sales, All copy and Split. An analyst walks to one set of records while customers wait at a till. A line shows where the till asks.](lab:where)

On the sales records, the report gets in the way of the till. A copy has its own resources, but changes take time to reach it, so the till must not ask it. (A till that asks the copy would also compete with the scan there. The picture leaves that out.)

A copy that is fine for a trend is wrong for this decision. Show the time of the last complete update on the report.
