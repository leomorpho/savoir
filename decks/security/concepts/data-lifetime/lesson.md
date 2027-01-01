# Data lifetime

**Collect less sensitive data and control every copy's lifetime.** Data never collected cannot be exposed by a later storage failure. Define a purpose, owner and retention period before collecting it.

## A name can come back

Watch what the analyst can learn from a coded visit when a second file arrives.

![Choose which other file reaches the analyst. A matching code links the visit to a named person.](lab:example)

The code replaces the name. Anyone who can still make the link needs to be included in the access review.

Removing direct names does not guarantee anonymity. If extra information can reconnect records to a person, the linkage remains sensitive. Tokenisation replaces a value with a substitute whose mapping is kept separately; encryption protects a value with a key. Both still require controls on recovery authority and usage.

## Apply it

Deletion needs an inventory of live stores, logs, derived datasets and backups. Remove active and derived copies, expire backups under a defined policy, and reapply deletion records before restored data becomes available. Recovery must not silently resurrect deleted data.

Location controls cover replicas, logs, backups and access paths, not just the main database's region. Identify who decides processing purposes and who operates on their instructions. Specific legal obligations need qualified review; a storage setting alone cannot establish compliance. Use allowlisted log fields and redact sensitive values before logging.
