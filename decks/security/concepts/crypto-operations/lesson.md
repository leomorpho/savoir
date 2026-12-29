# Crypto operations

**Use maintained cryptographic libraries and plan upgrades across stored formats and clients.** Inventory where cryptography is used, who owns the keys, which versions appear in stored records, and which clients must interoperate.

## The boundary

Keep algorithm selection and protocol negotiation inside established implementations. Versioned formats, migration tooling, tests and rollback plans make an upgrade possible. A configuration switch alone does not teach old readers how to decode a new format or recover old data.

## Apply it

For secure transport, deploy the required certificate chain and test with the real client types. A browser's cached intermediate certificate can hide an incomplete server configuration. Monitor certificate expiry and renewal; do not work around failures by disabling verification.

Certificate-transparency records help detect unexpected issuance but do not prevent it, and public records can expose hostnames. Digital signatures allow verification with a public key without sharing signing authority. A shared-key authenticator has a different trust boundary because its verifiers share authentication authority. Neither mechanism replaces identity validation, authorisation or key custody.
