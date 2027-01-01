# Security response

**Contain active authority first, then investigate and clean up.** A credential remains usable after its text disappears from a repository. Revoke or rotate it promptly, stop renewal when necessary, and assess dependent services before declaring containment complete.

## A copy has already left

A service still accepts the leaked pass. Watch the copy after the team acts.

![Choose the first response to a leaked pass and watch whether the copy still matches a pattern on the service’s list.](lab:example)

Removing the original stops some future copies. Only a change at the service can invalidate copies already held.

Preserve appropriate audit evidence and investigate use during the exposure window. Then remove the secret from the working tree and relevant history, prevent recurrence, and check for other copies. History cleanup reduces further exposure but cannot recall copies already taken.

## Apply it

Patch priority also needs context. Severity describes potential impact, not your actual exposure. Consider whether the affected code is deployed and reachable, whether exploitation is occurring, available mitigations, asset value and recovery options. Assign an owner and deadline, then verify the remediation.

An edge filter can reduce some request patterns, but cannot decide whether a valid-looking business action is authorised. Traffic that saturates an upstream link needs upstream capacity and filtering; an application cannot free bandwidth that never reaches it.
