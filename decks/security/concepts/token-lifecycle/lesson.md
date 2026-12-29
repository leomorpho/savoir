# Token lifecycle

**A token's expiry and revocation design determine how long its authority survives.** A self-contained token verified without a server lookup normally remains acceptable until expiry unless the verifier has another revocation mechanism.

## The boundary

Short access-token lifetimes reduce this window. Longer-lived refresh credentials need protected storage and a deliberate revocation policy. Rotation replaces a refresh token after use; reuse detection can reveal an old token being presented again. Legitimate concurrency and retry behaviour need defined handling rather than improvised exceptions.

## Apply it

For public-client login, use the established authorisation-code flow with a proof bound to that login attempt, through a maintained client library. Do not invent a substitute protocol.

Signing-key rotation is a migration. Publish the replacement verification key before issuing tokens with it, identify keys unambiguously, and retain old verification keys while legitimate old tokens remain valid. Emergency key removal has a different goal: rejecting possibly compromised authority may interrupt sessions.
