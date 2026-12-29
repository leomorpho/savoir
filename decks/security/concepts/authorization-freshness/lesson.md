# Authorization freshness

**Permission decisions must be fresh enough for the content they protect.** If someone loses access and new content arrives, an old cached allow must not expose that content.

## The boundary

Resource relationships can express rules such as a folder viewer may view its documents. Broad roles alone become awkward when access differs for each object. Relationship checks still need a consistency contract: which version of membership and content does a decision use?

## Apply it

One design carries a version requirement with new content and asks the policy service for a decision at least that fresh. Alternatively, invalidate relevant cached decisions with guarantees appropriate to the risk. A short cache lifetime limits stale access but does not eliminate it.

Central policy evaluation makes rules easier to review, test and audit. It adds latency and availability dependencies. Define failure behaviour explicitly, usually refusing protected operations when authority cannot be established, and test revocation alongside successful access.
