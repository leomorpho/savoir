# A copy is not a recovery guarantee

**A recovery copy must survive the failure, remain internally consistent and be usable with available keys.** Replication and backup solve different problems.

## How it works

A synchronous replica faithfully repeats an accidental delete. Recovering from that event requires an earlier protected version or log position. Separate administrative control and immutability can keep production compromise from destroying backups too.

Data files and their write-ahead log form one recovery state. Independently timed volume snapshots can capture an impossible combination. Use a supported application-consistent or coordinated procedure and prove it by restoring. Successful snapshot creation is not that proof.

## What to check

Encrypted copies are recoverable only while the required keys and key access survive. After intrusion, restore validated data onto trusted fresh hosts rather than assuming old whole-machine images are clean. Finally, health is not performance: lazily loaded snapshot blocks may make first reads slow. Include warming and representative checks in the recovery plan.

Point-in-time recovery combines a base copy with archived transaction logs up to the desired point. Persisting a newly created or renamed file name can also require synchronizing its containing directory.

An uncoordinated snapshot may provide only crash-consistent state: what an abrupt power loss would leave, requiring the application’s recovery procedure.
