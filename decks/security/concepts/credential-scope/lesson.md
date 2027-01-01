# Credential scope

**Give each workload only the authority it needs, for a limited time.** With its own identity, each can be cut off alone.

## One key each

A **workload** is a running program, and a **credential** is the key it shows to get in. Watch who stops working when the key that leaked is cancelled.

![Three services reach a database with keys. A thief copied one. Change whether they share a key, then cancel it.](lab:leaked)

A shared key cannot be taken from one holder only. Separate keys also show in the logs who did what.

## Keep it small and short

Start with few permissions and add what real work needs. Unused in a short watch does not mean unneeded: recovery steps are rare.

Prefer a short-lived credential that the platform issues after checking which workload is asking, over a secret copied into a file.

Expiry ends one credential. It does not shrink its permissions, and a compromised workload can fetch a new one. To contain it, also stop its renewal.
