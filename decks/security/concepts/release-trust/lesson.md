# Release trust

**Release trust needs an approved source, builder and artifact, linked by evidence.** A valid signature only shows who signed, not that the signer is allowed.

## What the gate asks

Your release workflow runs on a build service that many others use. An **artifact** is the file that gets deployed. A stranger sends a signed one too.

![Two signed releases, yours and a stranger's, arrive at the gate. Change what the gate accepts and watch which reach production.](lab:rule)

The gate must ask for the expected identity: your repository, workflow and environment. The service alone is shared.

## Check the evidence

Before deploying, verify the signer, the artifact's **digest** (its fingerprint), the source revision and the build workflow. **Provenance** is the signed record of how an artifact was produced. Keyless signing uses short-lived certificates tied to an identity, so you verify that identity.

## Keep the builder clean

Proposed code nobody has reviewed must not run in a job that holds production secrets or may sign releases.

Fix package names and versions, and say which registry each name comes from, so that a public look-alike cannot replace a private package. Keep an inventory of what is deployed, so that you can find an affected component in running releases.
