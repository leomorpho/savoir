# Release trust

**Release trust requires an approved source, builder and artifact, linked by evidence.** A signature from an unexpected identity or a build of unapproved source is not an approved release.

## The boundary

Deployment should verify artifact identity and digest, expected source revision, authorised build workflow and provenance. Provenance is evidence about how an artifact was produced. Maintain an inventory of deployed components so an affected dependency can be located in actual releases rather than only in source manifests.

## Apply it

Package resolution needs explicit namespace and registry rules. Verify package names and lock reviewed versions: ambiguous private/public names and misleadingly similar names create different selection risks.

Keep untrusted proposed code out of jobs with production secrets or release authority. For federated build identities, a shared platform issuer is insufficient; constrain the repository, workflow and permitted environment. Established keyless-signing systems can use short-lived identity-bound certificates and public records. Verify the expected identity and provenance, not merely that a signature exists.
