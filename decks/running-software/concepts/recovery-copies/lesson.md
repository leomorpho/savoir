# A copy is not a recovery guarantee

**A recovery copy must survive the failure, be consistent and be readable.** A replica and a backup solve different problems.

## Replica or backup

A **replica** receives each change as it happens. A **backup** keeps the data as it was at an earlier time. An operator is about to delete the orders. Watch what each copy can give back.

![A database holds old orders and one from today. An operator deletes them. Change the other copy between a live replica and a nightly backup.](lab:deleted)

Even a **synchronous** replica, which confirms each write before the database answers, repeats a delete faithfully. Going back needs an earlier protected version, or a base backup plus the change log replayed up to just before the mistake. Separate admin rights and copies that cannot be altered protect backups from a break-in too.

## Consistent and readable

Data files and their write-ahead log form one state. Snapshots of two volumes taken at different moments can combine into a state that never existed. Use a coordinated procedure. A snapshot that reports success proves nothing until you restore it.

Encrypted copies need their keys to survive. After a break-in, restore checked data onto fresh machines. Restored disks may load blocks slowly at first, so warm them up and test.
