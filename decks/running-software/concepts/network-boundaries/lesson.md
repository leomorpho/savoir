# Connections create dependencies

**Choose the smallest connectivity boundary that serves the need.** Joining networks gives broad routing; exposing a service gives access to that service. These choices create different failure and ownership boundaries.

## How it works

Pairwise peering is commonly non-transitive: a link from A to B and another from B to C does not imply that B forwards A's traffic to C. A transit hub can provide that forwarding, but adds a shared dependency, processing charges and a central policy surface.

A shared network reduces duplicated infrastructure but shares its address space, quotas and operational ownership. Separate accounts can bound credentials, quotas and billing while still sharing network dependencies. An account boundary alone does not guarantee runtime isolation.

## What to check

A dedicated hybrid circuit can improve bandwidth predictability relative to an internet tunnel. Private transport does not itself encrypt sensitive traffic. Plan redundant paths, encryption and the behavior when the shared connection fails.

An organization permission guardrail limits the permissions an account may receive; it does not grant those permissions itself.
