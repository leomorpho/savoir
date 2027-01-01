# Key custody

**Encryption protects data only within the boundary set by key access.** Separate permission to read stored ciphertext from permission to recover its keys, and audit both.

## Who can read the backup?

Watch which permissions bring both the locked record and the authority to open it to one job.

![Give a job access to a stored record, key service or both. Watch whether it can read the contents.](lab:example)

The backup job can copy a sealed record without permission to open it. A restore job may need both permissions.

In envelope encryption, a data key encrypts the payload and a key-encryption key protects the data key. Store the wrapped data key with the ciphertext and use a managed key service or established library for the wrapping operations. Bulk encryption can happen locally with a data key, avoiding a network call for every payload byte. The higher-level key can stay inside the key service.

## Apply it

Rotation is an operational migration. Changing a wrapping key does not automatically re-encrypt all historical payloads; track key versions and which material each protects. For ordinary service secrets, overlap old and new credentials while consumers switch, then revoke the old version and verify that nothing still depends on it.

Use authenticated encryption through established libraries. Bind required unencrypted record context as authenticated associated data, and verify it on reads. A plain hash detects accidental change but does not identify an authorised writer.
