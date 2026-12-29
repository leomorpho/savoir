# Token purpose

**Accept a token only for its intended recipient and purpose.** A login token tells a client who signed in. An access token authorises calls to a particular API. They are not interchangeable.

## The boundary

Use a maintained verification library with trusted issuer configuration. Verification includes the expected issuer, intended audience, time limits and allowed verification algorithms, as well as the signature. A valid signature alone says nothing about whether this API was meant to accept the token. Clients should treat access tokens as opaque; their internal format is the issuer's agreement with the API.

## Apply it

A service calling as itself needs its own service identity. A service acting for a user needs appropriately scoped delegated authority. Obtain a token intended for the downstream service instead of blindly forwarding one addressed elsewhere.

Mutual transport authentication identifies both ends of a connection. A token can carry delegated identity across service boundaries, but every recipient must still verify it and enforce authority.
