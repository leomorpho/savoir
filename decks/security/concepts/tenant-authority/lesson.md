# Tenant authority

**Authorise the caller's action on the specific resource.** Knowing who signed in is authentication. Deciding whether that identity may read this order or edit this field is authorisation.

## The boundary

Never trust a request's tenant identifier or role field as proof of authority. Derive scope from trusted identity and policy. Use allowlisted update fields so profile edits cannot overwrite internal privileges. A privileged helper must check the caller's rights before using its own broader rights; otherwise it lends its authority to the wrong caller.

## Apply it

In pooled storage, enforce tenant scope below ordinary handler code where possible, such as with tenant-scoped credentials or database policies. Verify every entry point, including background jobs and exports.

Dedicated tenant resources offer stronger separation at greater cost and operational effort. A hybrid can dedicate resources to some tenants and pool others. Neither layout eliminates authorisation checks: isolation boundaries and caller permissions solve related but different problems.
