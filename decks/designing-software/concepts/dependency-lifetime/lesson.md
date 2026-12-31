# A reference extends a lifetime

**An object lives at least as long as anything that keeps a reference to it.** Calling it per-request does not stop it from being reused.

## The captured request

A **handler** is the object that serves requests. A **session** holds one request's database work, and remembers what it has read. A **factory** is a function that makes a new session.

This handler is created once, at startup. Watch whose data each person gets.

![One handler serves three people. Change where its session comes from: made at startup, a factory called once, or a factory per request.](lab:desk)

The factory helps only if its result is not stored and reused. Otherwise later requests see each other's transaction state, use a closed session, or change the same data at once.

## Match owner and lifetime

Create the session inside the request and pass it to the work, or create the whole handler per request. Whoever creates it closes it, also when the work fails, and not while unfinished work still uses it.

Long life is fine for some things. Settings that never change can be shared safely. A user's identity or a session that changes cannot.

A **service locator** (code asks a registry for what it needs) hides what a class depends on. Review which object holds which reference.
