# Token lifecycle

**A token's expiry and revocation design decide how long its authority lasts.** Disabling an account does not by itself take back tokens already handed out.

## Who notices?

An **access token** is a signed pass for API calls. Watch the calls a disabled user makes, first with an API that only reads the token.

![An account is disabled just after it got a 60-minute token. Change whether the API asks the account server.](lab:disabled)

Without a lookup or another cancel list, the token works until it expires. Short lifetimes shrink that window.

## Longer-lived credentials

A **refresh token** fetches new access tokens. Store it securely, have a plan to cancel it, and replace it at each use. A replaced one coming back can reveal theft, but define how honest retries and parallel calls are handled. For login in an app that cannot keep a secret, use the standard authorization-code flow with PKCE, a proof tied to that one login, through a maintained library.

## Changing signing keys

Publish the new key before signing with it, give keys clear ids, and keep old ones while their tokens are valid. Removing a stolen key early is different: it rejects those tokens and ends sessions.
