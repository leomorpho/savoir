# Login resilience

**Protect login with several controls aimed at different failure modes.** Per-account lockout alone can block legitimate users and miss attempts spread across many accounts and sources.

## The boundary

Use long passwords, screening against compromised choices, secure password storage through established libraries, and layered rate controls. Prefer origin-bound public-key sign-in when supported. A credential bound to the genuine site's origin gives stronger resistance to a lookalike login page than a code a person can relay.

## Apply it

Recovery must uphold the same account boundary. Keep responses consistent for existing and nonexistent accounts across visible messages, status codes, redirects and processing paths. A generic sentence alone does not make the flow uniform.

Rate limits should consider account, source and aggregate patterns while allowing a recovery path for legitimate users. Measure actual outcomes and avoid exposing secrets in telemetry. A successful login still needs object-level authorisation; stronger authentication does not grant broader rights.
