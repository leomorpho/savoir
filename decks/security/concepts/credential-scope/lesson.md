# Credential scope

**Give each workload only the authority it needs, for a limited time.** Separate identities make actions attributable and allow one consumer to be revoked without interrupting every consumer.

## The boundary

When requirements are uncertain, begin with a narrow permission set in a controlled environment. Observe legitimate denied and successful operations, review their purpose, and expand deliberately. Usage logs help trim excess grants, but absence from a short observation window does not prove a permission unnecessary: rare recovery paths need review too.

## Apply it

Prefer platform-attested workload identity exchanged for short-lived credentials over a secret copied into configuration. Attestation means the platform supplies evidence of which workload is running. Trust must restrict that evidence to the intended workload, environment and audience.

Expiration bounds one credential's lifetime. It does not remove excessive permissions or stop a compromised workload obtaining fresh credentials. Revoke its ability to renew as part of containment.
