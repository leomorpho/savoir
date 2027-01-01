# Token purpose

**Accept a token only for its intended recipient and purpose.** A genuine signature proves who made a token, not where it may be used.

## Who is it for?

A **token** is a signed note that a program shows to get in. A **login token** tells an app who signed in. An **access token** permits calls to one API. Its **audience** names who it is for. Watch the door when a login token arrives.

![A web app shows its login token to the Orders API. Change what the API checks.](lab:login)

With the signature alone, any genuine token gets in. They are not interchangeable.

## Check all of it

Use a maintained library. Check the trusted issuer, the audience, the time limits, the allowed algorithms and the signature. A client should treat an access token as opaque: it does not read what is inside.

## Calling onward

A service calling as itself needs its own identity. A service acting for a user gets a new token, addressed to the next API and limited to the task. It does not forward the one it received. Each recipient checks it and enforces authority, even over a mutually authenticated connection.
